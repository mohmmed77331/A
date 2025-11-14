import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { User, Settings, Theme, UserRole } from '../types';
import { getUserByUsername } from '../services/database';
import i18n from '../lib/i18n';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasRole: (role: UserRole) => boolean;
}

interface SettingsContextType {
  settings: Settings;
  updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  formatCurrency: (amount: number) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const defaultSettings: Settings = {
  storeName: 'الشياكة للملابس الجاهزة',
  taxRate: 15,
  currency: 'SAR',
  language: 'ar',
  theme: 'dark',
  printerType: 'thermal',
};

// FIX: Changed AppProvider to be a React.FC to resolve a persistent TypeScript error about missing children.
export const AppProvider: React.FC = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!localStorage.getItem('shiakaUser'));
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('shiakaUser');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const savedSettings = localStorage.getItem('shiakaSettings');
    return savedSettings ? JSON.parse(savedSettings) : defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('shiakaSettings', JSON.stringify(settings));
    document.documentElement.className = settings.theme;
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    i18n.changeLanguage(settings.language);
    
    // Make body visible after theme is set to prevent flash of unstyled content
    document.body.classList.remove('no-flash');
  }, [settings]);
  
  const login = async (username: string, password: string): Promise<boolean> => {
    const foundUser = getUserByUsername(username);
    if (foundUser && password === '12345') { // Mocking password check
      setUser(foundUser);
      setIsAuthenticated(true);
      localStorage.setItem('shiakaUser', JSON.stringify(foundUser));
      return true;
    }
    return false;
  };
  
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('shiakaUser');
  };

  const hasRole = useCallback((role: UserRole) => {
    return user?.role === role;
  }, [user]);

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const formatCurrency = useCallback((amount: number) => {
    let convertedAmount = amount;
    let currencySymbol = 'SAR';
    if (settings.currency === 'YER') {
      convertedAmount *= 425;
      currencySymbol = 'YER';
    }
    return new Intl.NumberFormat(settings.language === 'ar' ? 'ar-SA' : 'en-US', {
      style: 'currency',
      currency: currencySymbol,
    }).format(convertedAmount);
  }, [settings.currency, settings.language]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, hasRole }}>
      <SettingsContext.Provider value={{ settings, updateSetting, formatCurrency }}>
        {children}
      </SettingsContext.Provider>
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AppProvider');
  }
  return context;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within an AppProvider');
  }
  return context;
};
