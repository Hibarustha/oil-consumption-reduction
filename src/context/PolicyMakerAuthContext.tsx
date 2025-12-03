'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { PolicyMakerUser } from '@/types/policyMaker';

interface AuthContextType {
  user: PolicyMakerUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

const PolicyMakerAuthContext = createContext<AuthContextType | undefined>(undefined);

export const PolicyMakerAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<PolicyMakerUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for existing session on initial load
    const checkAuth = async () => {
      try {
        // In a real app, you would verify the session with your backend
        const token = localStorage.getItem('policyMakerToken');
        if (token) {
          // Fetch user data using the token
          // This is a mock implementation
          const mockUser: PolicyMakerUser = {
            id: 'pm-123',
            name: 'Policy Analyst',
            email: 'analyst@example.com',
            role: 'analyst',
            organization: 'Health Ministry',
            region: 'National',
            permissions: ['view_dashboard', 'view_reports', 'export_data']
          };
          setUser(mockUser);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('policyMakerToken');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // In a real app, you would call your authentication API
      // This is a mock implementation
      if (email === 'policy@example.com' && password === 'policy123') {
        const mockUser: PolicyMakerUser = {
          id: 'pm-123',
          name: 'Policy Analyst',
          email: 'analyst@example.com',
          role: 'analyst',
          organization: 'Health Ministry',
          region: 'National',
          permissions: ['view_dashboard', 'view_reports', 'export_data']
        };
        
        localStorage.setItem('policyMakerToken', 'mock-jwt-token');
        setUser(mockUser);
        router.push('/policy/dashboard');
        return { success: true };
      } else {
        return { success: false, error: 'Invalid credentials' };
      }
    } catch (error) {
      console.error('Login failed:', error);
      return { success: false, error: 'An error occurred during login' };
    }
  };

  const logout = () => {
    localStorage.removeItem('policyMakerToken');
    setUser(null);
    router.push('/policy/login');
  };

  return (
    <PolicyMakerAuthContext.Provider 
      value={{ 
        user, 
        loading, 
        login, 
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </PolicyMakerAuthContext.Provider>
  );
};

export const usePolicyMakerAuth = (): AuthContextType => {
  const context = useContext(PolicyMakerAuthContext);
  if (context === undefined) {
    throw new Error('usePolicyMakerAuth must be used within a PolicyMakerAuthProvider');
  }
  return context;
};
