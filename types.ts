
export interface WeddingEvent {
  title: string;
  displayTitle?: string;
  date: string;
  displayDate: string;
  time: string;
  location: string;
  description: string;
  icon: 'ring' | 'reception' | 'dinner' | 'music';
}

export interface DetailedWeddingEvent extends WeddingEvent {
  hallName: string;
  mapUrl: string;
  galleryImages: string[];
  lat?: number;
  lng?: number;
}

export enum WishTone {
  HEARTFELT = 'Heartfelt',
  FUNNY = 'Funny',
  RELIGIOUS = 'Religious',
  FORMAL = 'Formal',
  POETIC = 'Poetic',
  INSPIRATIONAL = 'Inspirational',
  WITTY = 'Witty'
}

export enum WishLanguage {
  ENGLISH = 'English',
  TAMIL = 'Tamil',
  HINDI = 'Hindi',
  URDU = 'Urdu'
}

export enum WishLength {
  SHORT = 'Short',
  MEDIUM = 'Medium',
  LONG = 'Long'
}

export interface GeneratedWish {
  text: string;
  author: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  side: 'groom' | 'bride';
  role: 'parent' | 'sibling' | 'self' | 'grandparent' | 'spouse' | 'child';
  details: string;
  image?: string;
  initials: string;
}