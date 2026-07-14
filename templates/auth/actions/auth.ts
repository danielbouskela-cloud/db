// @ts-nocheck - Template file: remove this comment after copying to src/
'use server';

/**
 * Auth Server Actions
 *
 * INSTRUCTIONS FOR ADOPTION:
 * 1. Copy this file to src/actions/auth.ts
 * 2. Import and use these actions in your auth components
 * 3. Remove the @ts-nocheck comment at the top
 *
 * These actions follow the Result Pattern for consistent error handling.
 */

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { redirect } from 'next/navigation';

// ============================================
// TYPES
// ============================================

interface ActionResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface SignUpData {
  email: string;
  password: string;
  displayName?: string;
}

interface SignInData {
  email: string;
  password: string;
}

interface UserProfile {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
}

// ============================================
// SIGN UP
// ============================================

/**
 * Create a new user account
 */
export async function signUp(data: SignUpData): Promise<ActionResult<UserProfile>> {
  try {
    const supabase = await createClient();

    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          display_name: data.displayName,
        },
      },
    });

    if (error) {
      logger.error({ error, context: 'signUp' }, 'Failed to sign up user');

      // Map common errors to user-friendly messages
      if (error.message.includes('already registered')) {
        return { success: false, error: 'This email is already registered' };
      }
      if (error.message.includes('password')) {
        return { success: false, error: 'Password must be at least 6 characters' };
      }

      return { success: false, error: 'Failed to create account' };
    }

    if (!authData.user) {
      return { success: false, error: 'Failed to create account' };
    }

    return {
      success: true,
      data: {
        id: authData.user.id,
        email: authData.user.email || '',
        displayName: data.displayName || null,
        avatarUrl: null,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'signUp' }, 'Unexpected error during sign up');
    return { success: false, error: 'An unexpected error occurred' };
  }
}

// ============================================
// SIGN IN
// ============================================

/**
 * Sign in with email and password
 */
export async function signIn(data: SignInData): Promise<ActionResult<UserProfile>> {
  try {
    const supabase = await createClient();

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      logger.error({ error, context: 'signIn' }, 'Failed to sign in user');

      if (error.message.includes('Invalid login credentials')) {
        return { success: false, error: 'Invalid email or password' };
      }

      return { success: false, error: 'Failed to sign in' };
    }

    if (!authData.user) {
      return { success: false, error: 'Failed to sign in' };
    }

    // Fetch user profile
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('display_name, avatar_url')
      .eq('id', authData.user.id)
      .single();

    return {
      success: true,
      data: {
        id: authData.user.id,
        email: authData.user.email || '',
        displayName: profile?.display_name || null,
        avatarUrl: profile?.avatar_url || null,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'signIn' }, 'Unexpected error during sign in');
    return { success: false, error: 'An unexpected error occurred' };
  }
}

// ============================================
// SIGN OUT
// ============================================

/**
 * Sign out the current user
 */
export async function signOut(): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      logger.error({ error, context: 'signOut' }, 'Failed to sign out user');
      return { success: false, error: 'Failed to sign out' };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'signOut' }, 'Unexpected error during sign out');
    return { success: false, error: 'An unexpected error occurred' };
  }
}

/**
 * Sign out and redirect to login page
 * Use this in form actions where you want automatic redirection
 */
export async function signOutAndRedirect(): Promise<never> {
  await signOut();
  redirect('/login');
}

// ============================================
// GET CURRENT USER
// ============================================

/**
 * Get the currently authenticated user
 * Returns null if not authenticated (no error thrown)
 */
export async function getCurrentUser(): Promise<ActionResult<UserProfile | null>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { success: true, data: null };
    }

    // Fetch user profile
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('display_name, avatar_url')
      .eq('id', user.id)
      .single();

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email || '',
        displayName: profile?.display_name || null,
        avatarUrl: profile?.avatar_url || null,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'getCurrentUser' }, 'Unexpected error getting user');
    return { success: false, error: 'An unexpected error occurred' };
  }
}

// ============================================
// UPDATE PROFILE
// ============================================

interface UpdateProfileData {
  displayName?: string;
  avatarUrl?: string;
}

/**
 * Update the current user's profile
 */
export async function updateProfile(
  data: UpdateProfileData
): Promise<ActionResult<UserProfile>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .update({
        display_name: data.displayName,
        avatar_url: data.avatarUrl,
      })
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      logger.error({ error, context: 'updateProfile' }, 'Failed to update profile');
      return { success: false, error: 'Failed to update profile' };
    }

    return {
      success: true,
      data: {
        id: user.id,
        email: user.email || '',
        displayName: profile.display_name,
        avatarUrl: profile.avatar_url,
      },
    };
  } catch (error) {
    logger.error({ error, context: 'updateProfile' }, 'Unexpected error updating profile');
    return { success: false, error: 'An unexpected error occurred' };
  }
}

// ============================================
// PASSWORD RESET
// ============================================

/**
 * Send a password reset email
 */
export async function sendPasswordResetEmail(
  email: string
): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
    });

    if (error) {
      logger.error({ error, context: 'sendPasswordResetEmail' }, 'Failed to send reset email');
      // Don't reveal if email exists or not for security
      return { success: true, data: null };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error(
      { error, context: 'sendPasswordResetEmail' },
      'Unexpected error sending reset email'
    );
    return { success: false, error: 'An unexpected error occurred' };
  }
}

/**
 * Update password (after reset link clicked)
 */
export async function updatePassword(newPassword: string): Promise<ActionResult<null>> {
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      logger.error({ error, context: 'updatePassword' }, 'Failed to update password');
      return { success: false, error: 'Failed to update password' };
    }

    return { success: true, data: null };
  } catch (error) {
    logger.error({ error, context: 'updatePassword' }, 'Unexpected error updating password');
    return { success: false, error: 'An unexpected error occurred' };
  }
}

