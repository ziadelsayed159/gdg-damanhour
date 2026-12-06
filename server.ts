import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { SEED_DIRECTORY, SEED_EVENTS, SEED_POSTS, SEED_RSVPS, SEED_TRACKS } from './server/seedData.ts';
import type {
  CommunityEvent,
  CommunityPost,
  DirectoryMember,
  EventFormat,
  RsvpRecord,
  TechTrack,
  TechTrackId,
} from './src/types.ts';

dotenv.config();

interface AdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface StoreData {
  events: CommunityEvent[];
  rsvps: RsvpRecord[];
  directory: DirectoryMember[];
  tracks: TechTrack[];
  posts: CommunityPost[];
  adminCredential: AdminCredential | null;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'community-store.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path boundary.');
}

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const VALID_TRACKS: TechTrackId[] = ['Web', 'Android', 'AI', 'Cloud', 'Flutter'];
const VALID_FORMATS: EventFormat[] = ['Workshop', 'Meetup', 'DevFest', 'Study Jam'];
const VALID_CATEGORIES: CommunityPost['category'][] = ['Announcement', 'Recap', 'Call for Speakers'];

function ensureStore(): StoreData {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      events: SEED_EVENTS,
      rsvps: SEED_RSVPS,
      directory: SEED_DIRECTORY,
      tracks: SEED_TRACKS,
      posts: SEED_POSTS,
      adminCredential: null,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw) as Partial<StoreData>;
  return {
    events: Array.isArray(parsed.events) ? parsed.events : SEED_EVENTS,
    rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : SEED_RSVPS,
    directory: Array.isArray(parsed.directory) ? parsed.directory : SEED_DIRECTORY,
    tracks: Array.isArray(parsed.tracks) ? parsed.tracks : SEED_TRACKS,
    posts: Array.isArray(parsed.posts) ? parsed.posts : SEED_POSTS,
    adminCredential: parsed.adminCredential ?? null,
  };
}

function saveStore(data: StoreData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = path.resolve(DATA_DIR, `community-store.${process.pid}.tmp`);
  if (!tempPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temporary store path.');
  }
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function hashPasscode(passcode: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyScrypt(passcode: string, cred: AdminCredential): boolean {
  const derived = crypto.scryptSync(passcode, cred.salt, 64);
  const stored = Buffer.from(cred.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function verifyEnvPasscode(candidate: string, configured: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(a, b);
}

function signOrganizerToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role: 'organizer', exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyOrganizerToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { role?: string; exp?: number };
    return parsed.role === 'organizer' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidSafeUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function requireOrganizer(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (!verifyOrganizerToken(req.headers.authorization)) {
    res.status(401).json({ error: 'Organizer sign-in required.' });
    return;
  }
  next();
}

async function startServer() {
  ensureStore();
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (_req, res) => {
    const store = ensureStore();
    res.json({
      events: store.events,
      directory: store.directory,
      tracks: store.tracks,
      posts: store.posts,
    });
  });

  app.get('/api/auth/status', (_req, res) => {
    const store = ensureStore();
    const envPasscode = process.env.ORGANIZER_PASSCODE?.trim() || '';
    const hasEnvPasscode = envPasscode.length > 0;
    const mode = hasEnvPasscode || store.adminCredential !== null ? 'ready' : 'claim_required';
    res.json({ mode, hasEnvPasscode });
  });

  app.post('/api/auth/claim', (req, res) => {
    const envPasscode = process.env.ORGANIZER_PASSCODE?.trim() || '';
    if (envPasscode.length > 0) {
      res.status(409).json({ error: 'Organizer passcode is already configured via environment settings.' });
      return;
    }
    const store = ensureStore();
    if (store.adminCredential !== null) {
      res.status(409).json({ error: 'Organizer passcode has already been claimed.' });
      return;
    }
    const passcode = sanitizeText(req.body?.passcode, 128);
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
      return;
    }
    const { salt, hash } = hashPasscode(passcode);
    store.adminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);
    const session = signOrganizerToken();
    res.status(201).json(session);
  });

  app.post('/api/auth/login', (req, res) => {
    const passcode = sanitizeText(req.body?.passcode, 128);
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = process.env.ORGANIZER_PASSCODE?.trim() || '';
    const store = ensureStore();

    let valid = false;
    if (envPasscode.length > 0) {
      valid = verifyEnvPasscode(passcode, envPasscode);
    } else if (store.adminCredential) {
      valid = verifyScrypt(passcode, store.adminCredential);
    } else {
      res.status(409).json({ error: 'Organizer passcode is not initialized yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid organizer passcode.' });
      return;
    }

    const session = signOrganizerToken();
    res.json(session);
  });

  app.post('/api/rsvps', (req, res) => {
    const eventId = sanitizeText(req.body?.eventId, 100);
    const fullName = sanitizeText(req.body?.fullName, 120);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const affiliation = sanitizeText(req.body?.affiliation, 120);
    const role = sanitizeText(req.body?.role, 80);

    if (!eventId || !fullName || !email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid name, email address, and event.' });
      return;
    }

    const store = ensureStore();
    const eventIdx = store.events.findIndex((e) => e.id === eventId);
    if (eventIdx === -1) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }

    const event = store.events[eventIdx];
    const duplicate = store.rsvps.find((r) => r.eventId === eventId && r.email === email);
    if (duplicate) {
      res.status(409).json({ error: 'This email is already registered for this event.', ticketCode: duplicate.ticketCode });
      return;
    }

    if (event.registeredCount >= event.capacity) {
      res.status(409).json({ error: 'Event capacity is currently full.' });
      return;
    }

    const ticketCode = `GDG-DMN-${crypto.randomInt(1000, 9999)}`;
    const record: RsvpRecord = {
      id: `rsvp-${crypto.randomUUID().slice(0, 8)}`,
      eventId,
      fullName,
      email,
      affiliation: affiliation || 'Community Member',
      role: role || 'Developer',
      ticketCode,
      createdAt: new Date().toISOString(),
    };

    store.rsvps.unshift(record);
    store.events[eventIdx] = {
      ...event,
      registeredCount: event.registeredCount + 1,
    };
    saveStore(store);

    res.status(201).json({
      rsvp: record,
      event: store.events[eventIdx],
    });
  });

  app.get('/api/rsvps', requireOrganizer, (req, res) => {
    const eventId = sanitizeText(req.query.eventId, 100);
    const store = ensureStore();
    const rows = eventId ? store.rsvps.filter((r) => r.eventId === eventId) : store.rsvps;
    res.json({ rsvps: rows });
  });

  app.get('/api/rsvps/export', requireOrganizer, (req, res) => {
    const eventId = sanitizeText(req.query.eventId, 100);
    const store = ensureStore();
    const eventMap = new Map(store.events.map((e) => [e.id, e.title]));
    const rows = eventId ? store.rsvps.filter((r) => r.eventId === eventId) : store.rsvps;

    const header = ['Ticket Code', 'Event', 'Full Name', 'Email', 'Affiliation', 'Role', 'Registered At'];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...rows.map((r) =>
        [
          r.ticketCode,
          eventMap.get(r.eventId) || r.eventId,
          r.fullName,
          r.email,
          r.affiliation,
          r.role,
          r.createdAt,
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="gdg-damanhour-rsvps.csv"');
    res.send(lines.join('\n'));
  });

  app.post('/api/events', requireOrganizer, (req, res) => {
    const title = sanitizeText(req.body?.title, 140);
    const titleAr = sanitizeText(req.body?.titleAr, 140) || title;
    const summary = sanitizeText(req.body?.summary, 600);
    const summaryAr = sanitizeText(req.body?.summaryAr, 600) || summary;
    const date = sanitizeText(req.body?.date, 20);
    const time = sanitizeText(req.body?.time, 40) || '14:00 - 17:00';
    const location = sanitizeText(req.body?.location, 160);
    const locationAr = sanitizeText(req.body?.locationAr, 160) || location;
    const track = req.body?.track as TechTrackId;
    const format = req.body?.format as EventFormat;
    const capacity = Number(req.body?.capacity);
    const imageUrl = sanitizeText(req.body?.imageUrl, 300);
    const speakersRaw = Array.isArray(req.body?.speakers)
      ? req.body.speakers.map((s: unknown) => sanitizeText(s, 80)).filter(Boolean)
      : [];

    if (!title || !summary || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !location) {
      res.status(400).json({ error: 'Title, summary, valid date (YYYY-MM-DD), and location are required.' });
      return;
    }
    if (!VALID_TRACKS.includes(track) || !VALID_FORMATS.includes(format)) {
      res.status(400).json({ error: 'Invalid track or event format.' });
      return;
    }
    if (!Number.isFinite(capacity) || capacity < 5 || capacity > 5000) {
      res.status(400).json({ error: 'Capacity must be between 5 and 5000.' });
      return;
    }
    if (!isValidSafeUrl(imageUrl)) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }

    const newEvent: CommunityEvent = {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      title,
      titleAr,
      summary,
      summaryAr,
      date,
      time,
      location,
      locationAr,
      track,
      format,
      capacity: Math.round(capacity),
      registeredCount: 0,
      featured: Boolean(req.body?.featured),
      imageUrl: imageUrl || undefined,
      speakers: speakersRaw.length > 0 ? speakersRaw : ['GDG Damanhour Team'],
      agenda: [
        {
          time: time.split('-')[0]?.trim() || '14:00',
          title: `${title} — Main Session`,
          titleAr: `${titleAr} — الجلسة الرئيسية`,
          speaker: speakersRaw[0] || 'GDG Damanhour Team',
          speakerAr: speakersRaw[0] || 'فريق GDG دمنهور',
        },
      ],
    };

    const store = ensureStore();
    store.events.unshift(newEvent);
    saveStore(store);
    res.status(201).json({ event: newEvent });
  });

  app.put('/api/events/:id', requireOrganizer, (req, res) => {
    const id = sanitizeText(req.params.id, 100);
    const store = ensureStore();
    const idx = store.events.findIndex((e) => e.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    const existing = store.events[idx];
    const title = sanitizeText(req.body?.title, 140) || existing.title;
    const titleAr = sanitizeText(req.body?.titleAr, 140) || existing.titleAr;
    const summary = sanitizeText(req.body?.summary, 600) || existing.summary;
    const summaryAr = sanitizeText(req.body?.summaryAr, 600) || existing.summaryAr;
    const date = sanitizeText(req.body?.date, 20) || existing.date;
    const time = sanitizeText(req.body?.time, 40) || existing.time;
    const location = sanitizeText(req.body?.location, 160) || existing.location;
    const locationAr = sanitizeText(req.body?.locationAr, 160) || existing.locationAr;
    const track = VALID_TRACKS.includes(req.body?.track) ? (req.body.track as TechTrackId) : existing.track;
    const format = VALID_FORMATS.includes(req.body?.format) ? (req.body.format as EventFormat) : existing.format;
    const rawCapacity = req.body?.capacity !== undefined ? Number(req.body.capacity) : existing.capacity;
    const capacity = Number.isFinite(rawCapacity) ? Math.max(existing.registeredCount, Math.min(5000, Math.round(rawCapacity))) : existing.capacity;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Date must be YYYY-MM-DD.' });
      return;
    }

    const updated: CommunityEvent = {
      ...existing,
      title,
      titleAr,
      summary,
      summaryAr,
      date,
      time,
      location,
      locationAr,
      track,
      format,
      capacity,
    };

    store.events[idx] = updated;
    saveStore(store);
    res.json({ event: updated });
  });

  app.delete('/api/events/:id', requireOrganizer, (req, res) => {
    const id = sanitizeText(req.params.id, 100);
    const store = ensureStore();
    const before = store.events.length;
    store.events = store.events.filter((e) => e.id !== id);
    if (store.events.length === before) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    store.rsvps = store.rsvps.filter((r) => r.eventId !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/posts', requireOrganizer, (req, res) => {
    const title = sanitizeText(req.body?.title, 160);
    const titleAr = sanitizeText(req.body?.titleAr, 160) || title;
    const excerpt = sanitizeText(req.body?.excerpt, 320);
    const excerptAr = sanitizeText(req.body?.excerptAr, 320) || excerpt;
    const body = sanitizeText(req.body?.body, 2000) || excerpt;
    const bodyAr = sanitizeText(req.body?.bodyAr, 2000) || excerptAr;
    const category = VALID_CATEGORIES.includes(req.body?.category)
      ? (req.body.category as CommunityPost['category'])
      : 'Announcement';
    const authorName = sanitizeText(req.body?.authorName, 80) || 'GDG Damanhour Core Team';
    const authorNameAr = sanitizeText(req.body?.authorNameAr, 80) || 'فريق تنظيم GDG دمنهور';

    if (!title || !excerpt) {
      res.status(400).json({ error: 'Post title and summary are required.' });
      return;
    }

    const newPost: CommunityPost = {
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
      title,
      titleAr,
      excerpt,
      excerptAr,
      body,
      bodyAr,
      category,
      publishedAt: new Date().toISOString().slice(0, 10),
      authorName,
      authorNameAr,
    };

    const store = ensureStore();
    store.posts.unshift(newPost);
    saveStore(store);
    res.status(201).json({ post: newPost });
  });

  app.delete('/api/posts/:id', requireOrganizer, (req, res) => {
    const id = sanitizeText(req.params.id, 100);
    const store = ensureStore();
    const before = store.posts.length;
    store.posts = store.posts.filter((p) => p.id !== id);
    if (store.posts.length === before) {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GDG Damanhour server running on http://localhost:${PORT}`);
  });
}

startServer();
