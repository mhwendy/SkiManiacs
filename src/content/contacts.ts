// Club contact details: the single source for the Contacts screen, drawer and membership dialog.

export const CLUB_EMAIL = 'info@skimanijaci.com';
export const CLUB_WEBSITE = {
  label: 'skimanijaci.com',
  url: 'https://skimanijaci.com/',
} as const;

export const COORDINATORS = [
  { name: 'Pop', phone: '+381 600 218 657' },
  { name: 'Bata', phone: '+381 600 218 654' },
  { name: 'Djidja', phone: '+381 600 218 658' },
];

// The number shown to guests who ask how to become a member.
export const MEMBERSHIP_PHONE = COORDINATORS[0].phone;

export type SocialNetwork = 'facebook' | 'instagram' | 'x' | 'youtube';

export const SOCIAL_LINKS: readonly {
  network: SocialNetwork;
  label: string;
  value: string;
  url: string;
}[] = [
  {
    network: 'facebook',
    label: 'Facebook',
    value: 'SkiManijaci',
    url: 'https://www.facebook.com/skimanijaci',
  },
  {
    network: 'instagram',
    label: 'Instagram',
    value: '@skimanijaci',
    url: 'https://www.instagram.com/skimanijaci/',
  },
  {
    network: 'x',
    label: 'X (Twitter)',
    value: '@skimanijaci',
    url: 'https://x.com/skimanijaci',
  },
  {
    network: 'youtube',
    label: 'YouTube',
    value: 'SkiManijaci Channel',
    url: 'https://www.youtube.com/channel/UC-o7h3jbdLpe-UDPbU4v9pA',
  },
];

export function telUrl(phone: string): string {
  return `tel:${phone.replace(/\s+/g, '')}`;
}
