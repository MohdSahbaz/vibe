import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', {
        name,
        email,
        password,
      });
      login(res.data.token, res.data.user);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex selection:bg-accent/30 flex-row-reverse">
      {/* Right Side: Brand Visual */}
      <div className="hidden lg:flex w-1/2 relative bg-background border-l border-gray-200 dark:border-gray-800 overflow-hidden items-center justify-center">
         <div className="absolute inset-0 bg-gradient-to-bl from-accent/20 to-fuchsia-500/10 dark:from-accent/40 dark:to-background mix-blend-multiply dark:mix-blend-color" />
         
        {/* Animated Elements */}
        <motion.div 
          animate={{ scale: [1, 1.1, 1], rotate: [0, -90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute w-[800px] h-[800px] bg-accent/30 rounded-full blur-3xl -bottom-[20%] -right-[20%] opacity-50"
        />

        <div className="relative z-10 p-16 max-w-xl text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white dark:bg-card shadow-premium dark:shadow-premium-dark mb-8">
             <ShieldCheck size={40} className="text-accent" />
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6 tracking-tight">
            Join a Safe <br /> <span className="gradient-text">Community</span>.
          </h1>
          <p className="text-xl text-muted">
            VibeNow is built on trust and spontaneity. Create an account to start discovering the best micro-events near you today.
          </p>
        </div>
      </div>

      {/* Left Side: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-8 sm:p-8 bg-card">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">VibeNow</span>
          </Link>

          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold mb-3 tracking-tight">Create an account</h2>
            <p className="text-muted">Start meeting people and doing things instantly.</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="relative">
                <Input
                  label="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
            </div>

            {password && (
              <div className="flex items-center gap-2 text-xs mt-2">
                <div className={`h-1.5 flex-1 rounded-full ${password.length >= 6 ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-800'}`} />
                <div className={`h-1.5 flex-1 rounded-full ${password.length >= 10 ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-800'}`} />
                <div className={`h-1.5 flex-1 rounded-full ${password.length >= 14 ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-800'}`} />
              </div>
            )}

            <Button type="submit" size="lg" className="w-full mt-6" isLoading={loading}>
              Create Account
              <ArrowRight size={18} className="ml-2" />
            </Button>
          </form>

          <p className="mt-10 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-text hover:text-accent transition-colors">
              Log in instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
