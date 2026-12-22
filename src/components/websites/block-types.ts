// Shared landing-page block shape. Was copy-pasted three times (WebsitesClient,
// LandingPagePortalClient, AICreatorTab) with slight drift (CALCULATOR member
// and links[] field missing from some copies). Superset: all fields optional
// except id/type, so each consumer only sets what it needs.

export type LandingPageBlockType =
  | 'HEADER'
  | 'VIDEO'
  | 'PROPERTY'
  | 'LEAD_CAPTURE'
  | 'LINKS'
  | 'CALCULATOR';

export type LandingPageBlock = {
  id: string;
  type: LandingPageBlockType;
  title?: string;
  subtitle?: string;
  videoUrl?: string;
  address?: string;
  price?: number;
  beds?: number;
  baths?: number;
  remarks?: string;
  status?: string;
  ctaText?: string;
  links?: { label: string; href: string }[];
};
