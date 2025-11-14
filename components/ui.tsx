import React, { forwardRef, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Icons } from './Icons';

// --- Card ---
type CardProps = {
  children: ReactNode;
} & React.HTMLAttributes<HTMLDivElement>;

export const Card = ({ children, className, ...props }: CardProps) => (
  <div
    className={`bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl shadow-sm ${className}`}
    {...props}
  >
    {children}
  </div>
);

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: React.ReactElement;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ children, className, variant = 'primary', icon, ...props }, ref) => {
  const baseClasses = "px-4 py-2 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-background)]";
  
  const variantClasses = {
    primary: 'bg-[var(--color-primary)] text-[var(--color-primary-text)] hover:opacity-90 focus:ring-[var(--color-primary)]',
    secondary: 'bg-[var(--color-secondary)] text-[var(--color-secondary-text)] hover:opacity-90 focus:ring-[var(--color-secondary)]',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      ref={ref}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {icon && React.cloneElement(icon, { className: 'w-4 h-4' })}
      {children}
    </motion.button>
  );
});

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    icon?: React.ReactElement;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ className, icon, ...props }, ref) => (
  <div className="relative">
    {icon && <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none text-[var(--color-text-muted)]">{icon}</div>}
    <input
      ref={ref}
      className={`bg-[var(--color-input-bg)] border border-[var(--color-border)] text-[var(--color-text-base)] placeholder-[var(--color-text-muted)] text-sm rounded-lg focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] block w-full p-2.5 transition duration-300 ${icon ? 'ps-10' : ''} ${className}`}
      {...props}
    />
  </div>
));


// --- Modal ---
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  // FIX: Changed children type to ReactNode to be more flexible and fix type errors.
  children: React.ReactNode;
}

// FIX: Changed Modal to be a React.FC to resolve a persistent TypeScript error about missing children.
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: -20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: -20 }}
        className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-2xl shadow-2xl w-full max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
          <h3 className="text-xl font-bold text-[var(--color-text-base)]">{title}</h3>
          <button onClick={onClose} className="text-[var(--color-text-muted)] hover:text-[var(--color-text-base)] transition-colors">
            <Icons.Close size={24} />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
};