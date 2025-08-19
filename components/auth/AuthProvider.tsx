import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSupabase } from '../SupabaseProvider';
import { projectId, publicAnonKey } from '../../utils/supabase/info';
import { useAnalytics } from '../../utils/posthog';

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = useSupabase();
  const { identifyUser, trackEvent } = useAnalytics();

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        console.log('Checking for existing session...');
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          console.log('Found existing session for user:', session.user.email);
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: session.user.user_metadata?.name
          });
        } else {
          console.log('No existing session found');
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session ? 'Session exists' : 'No session');
      if (session?.user) {
        const userData = {
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name
        };
        setUser(userData);
        
        // Identify user in PostHog
        identifyUser(session.user.id, {
          email: session.user.email,
          name: session.user.user_metadata?.name
        });
        
        // Track auth event
        trackEvent('user_authenticated', {
          auth_event: event,
          user_id: session.user.id
        });
      } else {
        setUser(null);
        // Track sign out
        if (event === 'SIGNED_OUT') {
          trackEvent('user_signed_out');
        }
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        trackEvent('sign_in_failed', { error: error.message });
        return { success: false, error: error.message };
      }

      trackEvent('sign_in_success');
      return { success: true };
    } catch (error) {
      trackEvent('sign_in_error', { error: 'An unexpected error occurred' });
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      // Call our server endpoint for user creation
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-74e53879/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ email, password, name }),
      });

      const result = await response.json();

      if (!response.ok) {
        trackEvent('sign_up_failed', { error: result.error || 'Signup failed' });
        return { success: false, error: result.error || 'Signup failed' };
      }

      trackEvent('sign_up_success', { user_name: name });
      // Sign in the user after successful signup
      return await signIn(email, password);
    } catch (error) {
      trackEvent('sign_up_error', { error: 'An unexpected error occurred during signup' });
      return { success: false, error: 'An unexpected error occurred during signup' };
    }
  };

  const signOut = async () => {
    trackEvent('sign_out_initiated');
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}