'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useICPAuth } from '@/lib/icp/auth';
import { 
  Fingerprint, 
  Shield, 
  Sparkles, 
  ChevronRight,
  BookOpen,
  Zap,
  Lock,
  WifiOff,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

const features = [
  {
    icon: Shield,
    title: 'Passwordless Security',
    description: 'No passwords to forget or steal. Use Face ID, Touch ID, or hardware keys.',
  },
  {
    icon: WifiOff,
    title: 'Works Offline',
    description: 'Full functionality even during load shedding. Your data stays local.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Teaching',
    description: 'Hermes helps with lesson plans. SpaceBot builds tools. Both work offline.',
  },
];

export function LoginForm() {
  const { login, error } = useICPAuth();
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [showError, setShowError] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    if (error) {
      setShowError(true);
      setIsLoggingIn(false);
      const timer = setTimeout(() => setShowError(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      await login();
    } catch (err) {
      console.error('Login failed:', err);
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex">
      {/* Left Side - Login */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full mx-auto"
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Teacher's Chair</h1>
              <p className="text-sm text-slate-400">Command Center</p>
            </div>
          </Link>

          {/* Welcome Text */}
          <h2 className="text-4xl font-bold text-white mb-4">
            Welcome back,
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Educator
            </span>
          </h2>
          <p className="text-slate-400 mb-8">
            Sign in securely with Internet Identity. No passwords needed.
          </p>

          {/* Login Button */}
          <motion.button
            onClick={handleLogin}
            disabled={isLoggingIn}
            whileHover={{ scale: isLoggingIn ? 1 : 1.02 }}
            whileTap={{ scale: isLoggingIn ? 1 : 0.98 }}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-purple-500/25 transition-all"
          >
            {isLoggingIn ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Connecting...</span>
              </>
            ) : (
              <>
                <Fingerprint className="w-5 h-5" />
                <span>Connect with Internet Identity</span>
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </motion.button>

          {/* Error Message */}
          <AnimatePresence>
            {showError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* What is II? */}
          <div className="mt-8 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-white font-medium text-sm">What is Internet Identity?</h3>
                <p className="text-slate-400 text-sm mt-1">
                  Internet Identity is ICP&apos;s passwordless authentication system. 
                  Use Face ID, Touch ID, or hardware keys. Your biometric data 
                  never leaves your device.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-slate-500 text-sm">
            By signing in, you agree to our{' '}
            <Link href="/terms" className="text-purple-400 hover:text-purple-300">Terms</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-purple-400 hover:text-purple-300">Privacy Policy</Link>
          </p>
        </motion.div>
      </div>

      {/* Right Side - Features */}
      <div className="hidden lg:flex flex-1 bg-slate-900/50 backdrop-blur-xl border-l border-slate-800">
        <div className="flex flex-col justify-center px-16 max-w-2xl">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-8">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span className="text-yellow-400 font-medium">Built for South African Teachers</span>
            </div>

            <h3 className="text-3xl font-bold text-white mb-8">
              Why teachers love Teacher's Chair
            </h3>

            <div className="space-y-4">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  onMouseEnter={() => setHoveredFeature(index)}
                  onMouseLeave={() => setHoveredFeature(null)}
                  className={`p-6 rounded-xl transition-all cursor-pointer ${
                    hoveredFeature === index
                      ? 'bg-slate-800 border-purple-500/30'
                      : 'bg-slate-800/30 border-slate-700/30'
                  } border`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg transition-colors ${
                      hoveredFeature === index
                        ? 'bg-purple-500/20'
                        : 'bg-slate-700/50'
                    }`}>
                      <feature.icon className={`w-6 h-6 transition-colors ${
                        hoveredFeature === index
                          ? 'text-purple-400'
                          : 'text-slate-400'
                      }`} />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold mb-1">
                        {feature.title}
                      </h4>
                      <p className="text-slate-400 text-sm">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Testimonial */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-12 p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/20"
            >
              <p className="text-slate-300 italic mb-4">
                &ldquo;Teacher's Chair has transformed how I prepare lessons. The AI works 
                even during load shedding, and I love not having to remember 
                another password.&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold">
                  SJ
                </div>
                <div>
                  <p className="text-white font-medium">Sarah Johnson</p>
                  <p className="text-slate-400 text-sm">Math Teacher, Cape Town</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
