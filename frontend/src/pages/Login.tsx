import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', {
        email,
        password,
      });
      login(res.data.token, res.data.user);
      toast.success('Welcome back!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex selection:bg-accent/30">
      {/* Left Side: Brand Visual */}
      <div className="hidden lg:flex w-1/2 relative bg-background border-r border-gray-200 dark:border-gray-800 overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-tr from-accent/20 to-fuchsia-500/10 dark:from-accent/40 dark:to-background mix-blend-multiply dark:mix-blend-color" />
        
        {/* Animated Orbs */}
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute w-[800px] h-[800px] bg-accent/30 rounded-full blur-3xl -top-[20%] -left-[20%] opacity-50"
        />
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, -90, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute w-[600px] h-[600px] bg-fuchsia-500/20 rounded-full blur-3xl bottom-0 right-0 opacity-50"
        />

        <div className="relative z-10 p-16 max-w-xl text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-12 bg-white/10 dark:bg-black/10 backdrop-blur-md px-4 py-2 rounded-full border border-gray-200/50 dark:border-white/10 hover:bg-white/20 transition-colors">
            <Zap size={16} className="text-accent" />
            <span className="font-bold tracking-tight text-sm">VibeNow</span>
          </Link>
          <h1 className="text-5xl font-bold leading-tight mb-6 tracking-tight">
            Dive Back Into <br /> The <span className="gradient-text">Vibe</span>.
          </h1>
          <p className="text-xl text-muted">
            Thousands of spontaneous events are happening around you right now. Log in to join them.
          </p>
        </div>
      </div>

      {/* Right Side: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-8 sm:p-8 bg-card">
        <div className="w-full max-w-md">
          {/* Mobile Logo Logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">VibeNow</span>
          </Link>

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold mb-3 tracking-tight">Welcome back</h2>
            <p className="text-muted">Enter your details to access your account.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            
            <div className="space-y-1.5">
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-[38px] text-muted hover:text-text transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="flex justify-end">
                <a href="#" className="text-sm font-medium text-accent hover:text-accent/80 transition-colors">
                  Forgot Password?
                </a>
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full mt-2" isLoading={loading}>
              Sign In
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </form>

          <p className="mt-10 text-center text-sm text-muted">
            Don't have an account?{' '}
            <Link to="/signup" className="font-bold text-text hover:text-accent transition-colors">
              Sign up for free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
