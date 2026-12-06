export type Locale = 'en' | 'ar';

export type TechTrackId = 'Web' | 'Android' | 'AI' | 'Cloud' | 'Flutter';

export type EventFormat = 'Workshop' | 'Meetup' | 'DevFest' | 'Study Jam';

export interface AgendaItem {
  time: string;
  title: string;
  titleAr: string;
  speaker: string;
  speakerAr: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  titleAr: string;
  summary: string;
  summaryAr: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM - HH:MM
  location: string;
  locationAr: string;
  track: TechTrackId;
  format: EventFormat;
  capacity: number;
  registeredCount: number;
  featured?: boolean;
  imageUrl?: string;
  speakers: string[];
  agenda: AgendaItem[];
}

export interface RsvpRecord {
  id: string;
  eventId: string;
  fullName: string;
  email: string;
  affiliation: string;
  role: string;
  ticketCode: string;
  createdAt: string;
}

export interface DirectoryMember {
  id: string;
  name: string;
  nameAr: string;
  role: string;
  roleAr: string;
  category: 'Lead' | 'Organizer' | 'Speaker';
  specialty: TechTrackId;
  bio: string;
  bioAr: string;
  avatarUrl?: string;
  github?: string;
  linkedin?: string;
  sessionsCount: number;
}

export interface TrackResource {
  id: string;
  title: string;
  titleAr: string;
  type: 'Codelab' | 'Video' | 'Deck' | 'Repo';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  url: string;
}

export interface TechTrack {
  id: TechTrackId;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  leadName: string;
  leadNameAr: string;
  accentHex: string;
  resources: TrackResource[];
}

export interface CommunityPost {
  id: string;
  title: string;
  titleAr: string;
  excerpt: string;
  excerptAr: string;
  body: string;
  bodyAr: string;
  category: 'Announcement' | 'Recap' | 'Call for Speakers';
  publishedAt: string;
  authorName: string;
  authorNameAr: string;
}

export interface BootstrapPayload {
  events: CommunityEvent[];
  directory: DirectoryMember[];
  tracks: TechTrack[];
  posts: CommunityPost[];
}

export interface AuthStatus {
  mode: 'ready' | 'claim_required';
  hasEnvPasscode: boolean;
}
