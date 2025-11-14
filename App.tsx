
import React, { useEffect, useState, ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, NavLink, useNavigate } from 'react-router-dom';
import { AppProvider, useAuth, useSettings } from './context/AppContext';
import { initDB } from './services/database';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import Analytics from './pages/Analytics';
import Management from './pages/Management';
import SplashScreen from './components/SplashScreen';
import { Icons } from './components/Icons';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import Logo from './components/Logo';

// FIX: Changed AdminRoute to be a React.FC to resolve a persistent TypeScript error about missing children.
const AdminRoute: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (user?.role !== 'admin') {
    return <Navigate to="/" />;
  }
  return <>{children}</>;
};


function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeApp = () => {
      initDB();
      // Simulate loading time for DB seeding and setup
      setTimeout(() => {
        setLoading(false);
      }, 2500); 
    };
    initializeApp();
  }, []);

  return (
    <AppProvider>
      {loading ? <SplashScreen /> : (
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      )}
    </AppProvider>
  );
}

const AppRoutes = (): React.ReactElement => {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="*" 
        element={
          isAuthenticated ? <ProtectedLayout /> : <Navigate to="/login" />
        } 
      />
    </Routes>
  );
};

const ProtectedLayout = () => {
  const { settings } = useSettings();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.className = settings.theme;
    document.body.className = `bg-[var(--color-background)] text-[var(--color-text-base)] transition-colors duration-500 font-sans`;
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
  }, [settings]);

  return (
    <div className={`flex h-screen`}>
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/pos" element={<POS />} />
                <Route path="/products" element={<AdminRoute><Products /></AdminRoute>} />
                <Route path="/analytics" element={<AdminRoute><Analytics /></AdminRoute>} />
                <Route path="/management" element={<AdminRoute><Management /></AdminRoute>} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

const Sidebar = () => {
  const { t } = useTranslation();
  const { user } = useAuth();

  const navItems = [
    { to: '/', icon: <Icons.Dashboard />, label: t('Dashboard'), roles: ['admin', 'cashier'] },
    { to: '/pos', icon: <Icons.POS />, label: t('POS'), roles: ['admin', 'cashier'] },
    { to: '/products', icon: <Icons.Products />, label: t('Products'), roles: ['admin'] },
    { to: '/analytics', icon: <Icons.Analytics />, label: t('Analytics'), roles: ['admin'] },
    { to: '/management', icon: <Icons.Settings />, label: t('Management'), roles: ['admin'] },
  ];

  return (
    <nav className="w-20 lg:w-64 bg-[var(--color-sidebar)] border-e border-[var(--color-border)] p-4 flex flex-col shadow-lg">
      <div className="mb-10 pt-2">
        <Logo />
      </div>
      <ul className="space-y-3 flex-1">
        {navItems.filter(item => item.roles.includes(user?.role || '')).map(item => (
          <li key={item.to}>
            <NavLink 
              to={item.to} 
              className={({isActive}) => `flex items-center justify-center lg:justify-start gap-4 p-3 rounded-lg transition-colors text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)] hover:text-[var(--color-text-base)] ${isActive ? 'text-white bg-gradient-to-r from-[var(--color-accent-from)] to-[var(--color-accent-to)] shadow-lg' : ''}`
            }>
              {item.icon}
              <span className="hidden lg:inline font-semibold">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <LogoutButton />
      </div>
    </nav>
  );
};

const Header = () => {
  const { user } = useAuth();
  const { settings, updateSetting } = useSettings();
  const { t } = useTranslation();

  const toggleTheme = () => {
    updateSetting('theme', settings.theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--color-border)]">
        <div>
            <h2 className="text-xl font-semibold">{t('Welcome')}, {user?.username}</h2>
        </div>
        <div>
            <button onClick={toggleTheme} className="p-2 rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-secondary)]">
                {settings.theme === 'dark' ? <Icons.Sun /> : <Icons.Moon />}
            </button>
        </div>
    </header>
  );
};

const LogoutButton = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();
  
    const handleLogout = () => {
      logout();
      navigate('/login');
    };
  
    return (
      <button onClick={handleLogout} className="flex items-center justify-center lg:justify-start gap-4 p-3 rounded-lg transition-colors w-full text-red-500 hover:bg-red-500/20">
        <Icons.Logout />
        <span className="hidden lg:inline font-semibold">{t('Logout')}</span>
      </button>
    );
};

export default App;