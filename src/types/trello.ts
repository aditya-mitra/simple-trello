/**
 * Board interface for Trello board entities
 * Based on the /1/members/me/boards API endpoint response
 */
export interface Board {
  /** 24-character Trello board ID (required, unique) */
  id: string;

  /** Board display name (required) */
  name: string;

  /** Direct link to board on trello.com (required) */
  url: string;

  /** Board description (optional, may be empty) */
  desc?: string;

  /** Whether board is archived (required) */
  closed: boolean;

  /** Optional organization information */
  organization?: {
    id: string;
    name: string;
    displayName: string;
  };

  /** Optional board preferences */
  prefs?: BoardPreferences;

  /** Optional label names */
  labelNames?: Record<string, string>;

  /** Optional memberships */
  memberships?: Membership[];
}

/**
 * Board preferences interface
 */
export interface BoardPreferences {
  backgroundColor: string;
  backgroundImage?: string;
  backgroundBrightness: 'dark' | 'light';
}

/**
 * Board membership interface
 */
export interface Membership {
  id: string;
  idMember: string;
  memberType: string;
}

/**
 * Board validation rules
 */
export const BoardValidation = {
  /** Validates board ID format (24 hex characters) */
  isValidId: (id: string): boolean => /^[a-f0-9]{24}$/i.test(id),

  /** Validates board name (non-empty, max 16384 chars) */
  isValidName: (name: string): boolean => name.length > 0 && name.length <= 16384,

  /** Validates board URL format */
  isValidUrl: (url: string): boolean => url.startsWith('https://trello.com/b/'),

  /** Validates closed status is boolean */
  isValidClosed: (closed: unknown): closed is boolean => typeof closed === 'boolean'
};