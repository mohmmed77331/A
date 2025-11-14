import React, { useState } from 'react';
import { useAuth } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Icons } from '../components/Icons';
import { Button, Input } from '../components/ui';
import Logo from '../components/Logo';

const Login = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('12345');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = await login(username, password);
    if (success) {
      navigate('/');
    } else {
      setError('Invalid username or password');
    }
  };
  
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[var(--color-background)] p-4 transition-colors duration-500">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <form
          onSubmit={handleLogin}
          className="w-full p-8 bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl shadow-xl space-y-8"
        >
          <Logo variant="login" />
          
          <div className="space-y-4">
            <Input 
              type="text"
              placeholder={t('Username')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              icon={<Icons.Customer />}
            />
            <Input 
              type="password"
              placeholder={t('Password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              icon={<Icons.Logout />}
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <Button type="submit" className="w-full !py-3 !text-lg">
            {t('Login')}
          </Button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
