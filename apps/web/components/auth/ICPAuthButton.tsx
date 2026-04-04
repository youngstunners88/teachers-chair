'use client';

import { useRouter } from 'next/navigation';
import { useICPAuth } from '@/lib/icp/auth';
import { motion } from 'framer-motion';
import { Fingerprint, LogOut, Loader2 } from 'lucide-react';

export function ICPAuthButton() {
  const router = useRouter();
  const { isAuthenticated, principal, isLoading, login, logout } = useICPAuth();

  const handleLogin = async () => {
    try {
      await login();
      const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || '/dashboard';
      sessionStorage.removeItem('redirectAfterLogin');
      router.push(redirectUrl);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  if (isLoading) {
    return (
      <button 
        disabled 
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-slate-400 cursor-not-allowed"
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading...</span>
      </button>
    );
  }

  if (isAuthenticated) {
    return (
      <motion.button
        onClick={handleLogout}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
      >
        <LogOut className="w-4 h-4" />
        <span className="hidden sm:inline">
          {principal?.slice(0, 6)}...{principal?.slice(-4)}
        </span>
      </motion.button>
    );
  }

  return (
    <motion.button
      onClick={handleLogin}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-medium transition-all shadow-lg shadow-purple-500/25"
    >
      <Fingerprint className="w-4 h-4" />
      <span>Sign In</span>
    </motion.button>
  );
}
