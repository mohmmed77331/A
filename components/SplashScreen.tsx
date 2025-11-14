import React from 'react';
import { motion } from 'framer-motion';
import Logo from './Logo';

const SplashScreen = () => {
  return (
    <div 
      className="fixed inset-0 flex flex-col items-center justify-center bg-[#1a3a69] z-50 p-4"
    >
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center"
        >
            <Logo />
        </motion.div>

        <div className="absolute bottom-10 w-full max-w-xs text-center">
             <div className="w-full h-1.5 bg-white/10 rounded-full mx-auto overflow-hidden">
                <motion.div
                    className="h-1.5 bg-[#d4af37] rounded-full"
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                />
            </div>
        </div>
    </div>
  );
};

export default SplashScreen;
