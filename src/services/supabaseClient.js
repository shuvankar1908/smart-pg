import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const hasConfiguredUrl = Boolean(
  supabaseUrl &&
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

let isValidSupabaseUrl = false;
try {
  const parsedUrl = new URL(supabaseUrl);
  isValidSupabaseUrl = parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
} catch {
  isValidSupabaseUrl = false;
}

export const supabaseConfigError = hasConfiguredUrl && !isValidSupabaseUrl
  ? 'VITE_SUPABASE_URL must be copied as a complete http:// or https:// URL from Supabase Project Settings.'
  : hasConfiguredUrl && !supabaseAnonKey
    ? 'VITE_SUPABASE_ANON_KEY is missing from .env.local.'
    : '';

// Check if valid credentials are provided
export const isSupabaseConfigured = Boolean(
  isValidSupabaseUrl &&
  supabaseAnonKey &&
  hasConfiguredUrl &&
  supabaseAnonKey !== 'your-anon-public-key-here'
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Safe Authentication Wrappers
export async function signUpWithEmail(email, password, fullName = '', roomNumber = '') {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Running in Local Demo Mode.');
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, room_number: roomNumber }
    }
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email, password) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Running in Local Demo Mode.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  if (error) throw error;
  return data;
}

export async function signOutUser() {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function resetPasswordForEmail(email) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured. Running in Local Demo Mode.');
  }
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/?mode=reset`
  });
  if (error) throw error;
  return data;
}

export async function updatePassword(password) {
  if (!isSupabaseConfigured) {
    throw new Error('Password recovery is not available in Local Demo Mode.');
  }
  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
  return data;
}

export async function getCurrentUser() {
  if (!isSupabaseConfigured) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}
