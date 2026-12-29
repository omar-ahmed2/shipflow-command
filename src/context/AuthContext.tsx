import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import type { Tables } from '@/types/supabase';

type UserProfile = Tables<'users'>;
type CourierProfile = Tables<'couriers'>;
type SellerProfile = Tables<'sellers'>;

interface AuthContextType {
  user: UserProfile | null;
  courierProfile: CourierProfile | null;
  sellerProfile: SellerProfile | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [courierProfile, setCourierProfile] = useState<CourierProfile | null>(null);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const profile = await api.auth.loadProfile(userId);
      setUser(profile.user);
      setCourierProfile(profile.courierProfile);
      setSellerProfile(profile.sellerProfile);
    } catch (err) {
      console.error('Error fetching profile:', err);
      setUser(null);
      setCourierProfile(null);
      setSellerProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check active sessions and sets the user
    api.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for changes on auth state (logged in, signed out, etc.)
    const { data: { subscription } } = api.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setUser(null);
        setCourierProfile(null);
        setSellerProfile(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const { error } = await api.auth.signIn(email, password);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }, []);

  const logout = useCallback(async () => {
    await api.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      courierProfile, 
      sellerProfile, 
      login, 
      logout, 
      isAuthenticated: !!user, 
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
