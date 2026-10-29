import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  isSupabaseConfigured,
  supabase,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  resetPasswordForEmail,
  updatePassword,
  supabaseConfigError
} from '../services/supabaseClient.js';
import { logActivity } from '../services/storageService.js';

const AuthContext = createContext();

const LOCAL_AUTH_KEY = 'smart_pg_auth_session_v1';
const LOCAL_DEMO_MODE_KEY = 'smart_pg_local_demo_mode_v1';

function toAppUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Resident Student',
    roomNumber: user.user_metadata?.room_number || '101',
    isDemo: false
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load existing session on startup
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('mode') === 'reset') {
      localStorage.removeItem(LOCAL_DEMO_MODE_KEY);
      localStorage.removeItem(LOCAL_AUTH_KEY);
    }

    if (isSupabaseConfigured && supabase) {
      let active = true;
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (active && localStorage.getItem(LOCAL_DEMO_MODE_KEY) !== 'true') {
          setUser(toAppUser(session?.user));
          setLoading(false);
        }
      });

      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!active) return;
        if (localStorage.getItem(LOCAL_DEMO_MODE_KEY) === 'true') {
          try {
            const raw = localStorage.getItem(LOCAL_AUTH_KEY);
            setUser(raw ? JSON.parse(raw) : null);
          } catch {
            setUser(null);
          }
        } else {
          setUser(toAppUser(session?.user));
        }
        setLoading(false);
      }).catch(error => {
        console.warn('Supabase session load error:', error);
        if (active) setLoading(false);
      });

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }

    try {
      if (localStorage.getItem(LOCAL_DEMO_MODE_KEY) === 'true') {
        const raw = localStorage.getItem(LOCAL_AUTH_KEY);
        setUser(raw ? JSON.parse(raw) : null);
      } else {
        localStorage.removeItem(LOCAL_AUTH_KEY);
        setUser(null);
      }
    } catch (error) {
      console.warn('Local auth load error:', error);
      setUser(null);
    }
    setLoading(false);
  }, []);

  // Sign In function
  const signIn = async (email, password) => {
    if (isSupabaseConfigured) {
      const data = await signInWithEmail(email, password);
      localStorage.removeItem(LOCAL_DEMO_MODE_KEY);
      localStorage.removeItem(LOCAL_AUTH_KEY);
      const appUser = toAppUser(data.user);
      setUser(appUser);
      logActivity('User Signed In', `${appUser.fullName} logged into Smart PG`);
      return appUser;
    } else {
      throw new Error('Local Demo Mode has no real accounts or password verification. Configure Supabase to sign in, or use the one-click demo login.');
    }
  };

  // Sign Up function
  const signUp = async (email, password, fullName = '', roomNumber = '204') => {
    if (isSupabaseConfigured) {
      const data = await signUpWithEmail(email, password, fullName, roomNumber);
      if (!data.session) {
        return { requiresEmailConfirmation: true };
      }
      localStorage.removeItem(LOCAL_DEMO_MODE_KEY);
      localStorage.removeItem(LOCAL_AUTH_KEY);
      const appUser = toAppUser(data.user);
      setUser(appUser);
      logActivity('Account Created', `Created account for ${appUser.fullName}`);
      return appUser;
    } else {
      throw new Error('Account creation requires Supabase. Local Demo Mode does not create password-protected accounts.');
    }
  };

  // Quick 1-Click Demo Login (Pre-authenticated sample account)
  const loginAsDemo = async (demoName = 'Aman Sharma', demoEmail = 'aman.student@smartpg.local') => {
    if (isSupabaseConfigured) await signOutUser();
    const demoUser = {
      id: 'demo-student-01',
      email: demoEmail,
      fullName: demoName,
      roomNumber: '204',
      isDemo: true
    };
    localStorage.setItem(LOCAL_DEMO_MODE_KEY, 'true');
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    logActivity('Demo Login', 'Logged in as Demo Resident (Aman Sharma)');
    return demoUser;
  };

  // Sign Out function
  const signOut = async () => {
    if (isSupabaseConfigured && !user?.isDemo) {
      await signOutUser();
    }
    localStorage.removeItem(LOCAL_DEMO_MODE_KEY);
    localStorage.removeItem(LOCAL_AUTH_KEY);
    setUser(null);
    logActivity('User Signed Out', 'Logged out of Smart PG session');
  };

  // Password Reset function
  const resetPassword = async (email) => {
    if (isSupabaseConfigured) {
      return await resetPasswordForEmail(email);
    } else {
      throw new Error('Password reset requires a Supabase account.');
    }
  };

  const changePassword = async (password) => {
    if (!isSupabaseConfigured) throw new Error('Password recovery is not available in Local Demo Mode.');
    return updatePassword(password);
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
        updatePassword: changePassword,
        isSupabase: isSupabaseConfigured,
        supabaseConfigError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
