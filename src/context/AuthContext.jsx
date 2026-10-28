import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  isSupabaseConfigured,
  supabase,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  resetPasswordForEmail
} from '../services/supabaseClient.js';
import { logActivity } from '../services/storageService.js';

const AuthContext = createContext();

const LOCAL_AUTH_KEY = 'smart_pg_auth_session_v1';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load existing session on startup
  useEffect(() => {
    async function initAuth() {
      setLoading(true);
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setUser({
              id: session.user.id,
              email: session.user.email,
              fullName: session.user.user_metadata?.full_name || 'Resident Student',
              isDemo: false
            });
          }
        } catch (e) {
          console.warn('Supabase session load error:', e);
        }
      } else {
        // Local Demo Auth
        try {
          const raw = localStorage.getItem(LOCAL_AUTH_KEY);
          if (raw) {
            setUser(JSON.parse(raw));
          }
        } catch (e) {
          console.warn('Local auth load error:', e);
        }
      }
      setLoading(false);
    }
    initAuth();
  }, []);

  // Sign In function
  const signIn = async (email, password) => {
    if (isSupabaseConfigured) {
      const data = await signInWithEmail(email, password);
      const appUser = {
        id: data.user.id,
        email: data.user.email,
        fullName: data.user.user_metadata?.full_name || email.split('@')[0],
        isDemo: false
      };
      setUser(appUser);
      logActivity('User Signed In', `${appUser.fullName} logged into Smart PG`);
      return appUser;
    } else {
      // Local demo mode verification
      if (!email || !password) {
        throw new Error('Please enter both email and password.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      const appUser = {
        id: `user-${Date.now()}`,
        email: email.trim(),
        fullName: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        roomNumber: '204',
        isDemo: true
      };
      localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(appUser));
      setUser(appUser);
      logActivity('User Signed In', `${appUser.fullName} signed in (Local Demo Session)`);
      return appUser;
    }
  };

  // Sign Up function
  const signUp = async (email, password, fullName = '', roomNumber = '204') => {
    if (isSupabaseConfigured) {
      const data = await signUpWithEmail(email, password, fullName);
      const appUser = {
        id: data.user?.id || `user-${Date.now()}`,
        email,
        fullName: fullName || email.split('@')[0],
        roomNumber,
        isDemo: false
      };
      setUser(appUser);
      logActivity('Account Created', `Created account for ${appUser.fullName}`);
      return appUser;
    } else {
      if (!email || !password) {
        throw new Error('Email and password are required.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      const appUser = {
        id: `user-${Date.now()}`,
        email: email.trim(),
        fullName: fullName.trim() || email.split('@')[0],
        roomNumber: roomNumber.trim() || '204',
        isDemo: true
      };
      localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(appUser));
      setUser(appUser);
      logActivity('Account Created', `New resident registered: ${appUser.fullName}`);
      return appUser;
    }
  };

  // Quick 1-Click Demo Login (Pre-authenticated sample account)
  const loginAsDemo = (demoName = 'Aman Sharma', demoEmail = 'aman.student@smartpg.local') => {
    const demoUser = {
      id: 'demo-student-01',
      email: demoEmail,
      fullName: demoName,
      roomNumber: '204',
      isDemo: true
    };
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    logActivity('Demo Login', 'Logged in as Demo Resident (Aman Sharma)');
    return demoUser;
  };

  // Sign Out function
  const signOut = async () => {
    if (isSupabaseConfigured) {
      await signOutUser();
    }
    localStorage.removeItem(LOCAL_AUTH_KEY);
    setUser(null);
    logActivity('User Signed Out', 'Logged out of Smart PG session');
  };

  // Password Reset function
  const resetPassword = async (email) => {
    if (isSupabaseConfigured) {
      return await resetPasswordForEmail(email);
    } else {
      // Simulated reset for local demo mode
      logActivity('Password Reset Requested', `Simulated password reset email sent to ${email}`);
      return { success: true };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        signIn,
        signUp,
        loginAsDemo,
        signOut,
        resetPassword,
        isSupabase: isSupabaseConfigured
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
