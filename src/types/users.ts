/**
 * User Types
 *
 * Type definitions for the user management system.
 */

// User roles
export type UserRole = 'admin' | 'analyst';

// User profile (matches database schema)
export interface UserProfile {
  id: string;
  display_name: string;
  role: UserRole;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Form data for creating/updating users
export interface UserFormData {
  email: string;
  displayName: string;
  role: UserRole;
}

// Human-readable labels (Portuguese)
export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  analyst: 'Analista',
};

// Helper to get initials from display name
export function getInitials(displayName: string): string {
  return displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}
