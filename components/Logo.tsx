import React from 'react';
import { Icons } from './Icons';

interface LogoProps {
  variant?: 'default' | 'login';
  className?: string;
}

const Logo = ({ variant = 'default', className = '' }: LogoProps) => {
  if (variant === 'login') {
    return (
      <div className={`flex flex-col items-center justify-center text-center ${className}`}>
        <div className="bg-[#d4af37] p-4 rounded-xl shadow-lg">
          <Icons.Thobe className="w-20 h-20 text-white" />
        </div>
        <div className="mt-4">
          <h1 className="text-3xl font-bold text-[var(--color-text-base)] tracking-wider" style={{ fontFamily: "'Poppins', sans-serif" }}>
            ShiakaTrack
          </h1>
          <p className="text-[var(--color-text-muted)] text-lg mt-1" style={{ fontFamily: "'Cairo', sans-serif" }}>
            نظام إدارة المخزون والمبيعات
          </p>
        </div>
      </div>
    );
  }

  // Default variant for sidebar
  return (
    <div className={`flex items-center justify-center lg:justify-start gap-4 ${className}`}>
        <div className="bg-gradient-to-br from-[var(--color-accent-from)] to-[var(--color-accent-to)] p-2 rounded-lg">
            <Icons.Thobe className="w-8 h-8 text-white" />
        </div>
        <div className="hidden lg:block">
            <h1 className="text-xl font-bold text-[var(--color-text-base)]" style={{ fontFamily: "'Poppins', sans-serif" }}>
                ShiakaTrack
            </h1>
        </div>
    </div>
  );
};

export default Logo;
