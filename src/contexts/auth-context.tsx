import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import type { Session } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

type UserProfile = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  company_id: string | null;
  role: string;
};

type AuthContextType = {
  session: Session | null;
  isLoading: boolean;
  profile: UserProfile | null;
  isProfileLoading: boolean;
  profileError: string;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  isRecoveringPassword: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [isRecoveringPassword, setIsRecoveringPassword] = useState(false);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {

        console.log('[Auth State]', event, {
          hasSession: Boolean(session),
        });

          setSession(session);

          if (event === 'PASSWORD_RECOVERY') {
            setIsRecoveringPassword(true);
          }

          if (event === 'SIGNED_OUT') {
            setIsRecoveringPassword(false);
          }

          setIsLoading(false);
        });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function refreshProfile() {
    const userId = session?.user.id;

    if (!userId) return;

    setIsProfileLoading(true);
    setProfileError('');

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email, company_id, role')
        .eq('id', userId)
        .single();

      if (error) throw error;

      setProfile(data as UserProfile);
    } catch (err) {
      console.error('Profile refresh error:', err);
      setProfileError(
        'No pudimos actualizar tu perfil. Inténtalo nuevamente.'
      );
    } finally {
      setIsProfileLoading(false);
    }
  }

  useEffect(() => {
    const userId = session?.user.id;

    if (!userId) {
      setProfile(null);
      setIsProfileLoading(false);
      setProfileError('');
      return;
    }

    const authenticatedUserId: string = userId;

    let isActive = true;

    async function fetchProfile() {
      setIsProfileLoading(true);
      setProfileError('');

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, email, company_id, role')
          .eq('id', authenticatedUserId)
          .single();

        if (error) throw error;

        if (isActive) {
          setProfile(data as UserProfile);
        }
      } catch (err) {
        console.error('Profile fetch error:', err);

        if (isActive) {
          setProfile(null);
          setProfileError(
            'No pudimos cargar tu perfil. Comprueba tu conexión e inténtalo de nuevo.'
          );
        }
      } finally {
        if (isActive) {
          setIsProfileLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      isActive = false;
    };
  }, [session?.user.id]);

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        profile,
        isProfileLoading,
        profileError,
        refreshProfile,
        signOut,
        isRecoveringPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider.'
    );
  }

  return context;
}
