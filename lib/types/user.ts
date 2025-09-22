export interface User {
  username: string;
  trelloUserId?: string;
  displayName?: string;
  avatarUrl?: string;
}

export interface UserValidationError {
  field: string;
  message: string;
}

export function validateUsername(username: string): UserValidationError | null {
  const trimmed = username.trim();

  if (!trimmed) {
    return {
      field: 'username',
      message: 'Username is required'
    };
  }

  if (trimmed.length > 255) {
    return {
      field: 'username',
      message: 'Username must be 255 characters or less'
    };
  }

  return null;
}