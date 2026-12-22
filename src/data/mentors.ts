import { GuestRole } from "./videos";

export interface Mentor {
  id: string;
  name: string;
  country: string;
  role: GuestRole;
  company?: string;
  description: string;
  available: boolean;
  avatar?: string;
  profileUrl?: string;
  youtubeVideoId?: string;
}

// Real people only. The homepage section, its menu link and /fa/mentors stay
// hidden while this list is empty.
export const mentors: Mentor[] = [];
