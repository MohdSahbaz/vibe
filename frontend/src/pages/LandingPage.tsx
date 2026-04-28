import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Button } from '../components/ui/Button';
import { ShieldCheck, Zap, ArrowRight, MessageCircle } from 'lucide-react';


export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-text overflow-hidden selection:bg-accent/30">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 overflow-hidden">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center">
              <Zap size={16} className="text-white sm:w-5 sm:h-5" />
            </div>
            <span className="font-bold text-lg sm:text-xl tracking-tight hidden xxs:block">VibeNow</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted">
            <a href="#features" className="hover:text-text transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-text transition-colors">How it Works</a>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <ThemeToggle />
            <Button variant="ghost" className="hidden sm:inline-flex" onClick={() => navigate('/login')}>Log in</Button>
            <Button className="text-xs px-3 py-1.5 h-8 sm:h-auto sm:px-4 sm:py-2 sm:text-sm" onClick={() => navigate('/signup')}>Join Waitlist</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 sm:pt-32 pb-16 sm:pb-20 lg:pt-48 lg:pb-32 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row items-center gap-10 sm:gap-16">
          <div className="flex-1 text-center lg:text-left z-10 w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-tight tracking-tight mb-4 sm:mb-6">
                Meet People.<br />
                Do Things.<br />
                <span className="gradient-text">Right Now.</span>
              </h1>
              <p className="text-base sm:text-xl text-muted mb-8 sm:mb-10 max-w-[280px] sm:max-w-2xl mx-auto lg:mx-0">
                Create spontaneous plans and instantly connect with nearby people who match your vibe. No more lonely evenings or cancelled plans.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 justify-center lg:justify-start">
                <Button size="lg" className="w-full sm:w-auto group" onClick={() => navigate('/signup')}>
                  Join the Waitlist
                  <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button size="lg" variant="secondary" className="w-full sm:w-auto" onClick={() => navigate('/login')}>
                  Explore Live Demo
                </Button>
              </div>
              
              </motion.div>
          </div>

          {/* Abstract Hero Visual */}
          <div className="flex-1 w-full h-[400px] sm:h-[500px] relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-transparent rounded-[3rem] -rotate-6 scale-95 blur-xl opacity-50 dark:opacity-20" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative w-full h-full bg-card border border-gray-200 dark:border-gray-800 rounded-[2.5rem] shadow-2xl overflow-hidden flex items-center justify-center"
            >
              {/* Background gradient blobs */}
              <div className="absolute w-72 h-72 bg-accent/30 rounded-full blur-3xl top-[-20%] left-[-10%] animate-pulse" />
              <div className="absolute w-64 h-64 bg-fuchsia-500/20 rounded-full blur-3xl bottom-[-10%] right-[-10%] animate-pulse" style={{ animationDelay: '1s' }} />
              <div className="absolute w-40 h-40 bg-indigo-500/20 rounded-full blur-2xl top-[40%] right-[20%] animate-pulse" style={{ animationDelay: '2s' }} />

              {/* Central live indicator */}
              <div className="relative z-10 flex flex-col items-center gap-4 select-none">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-accent to-fuchsia-500 flex items-center justify-center shadow-xl shadow-accent/30">
                  <Zap size={36} className="text-white" />
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs font-bold text-green-500 uppercase tracking-widest">Live Now</span>
                  </div>
                  <p className="text-sm font-semibold text-muted">Real events happening near you</p>
                </div>
              </div>

              {/* Floating vibe tags */}
              {['🍕 Foodie', '☕ Chill', '🏃 Fitness', '💡 Productive'].map((tag, i) => (
                <motion.div
                  key={tag}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.15, type: 'spring' }}
                  className="absolute glass px-3 py-1.5 rounded-full text-xs font-bold border border-white/20 shadow-sm"
                  style={{
                    top: `${[15, 60, 75, 25][i]}%`,
                    left: `${[10, 70, 15, 72][i]}%`,
                  }}
                >
                  {tag}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-6 bg-gray-50/50 dark:bg-black/20">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Why VibeNow?</h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">Everything you need to meet people safely and instantly.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Zap, title: 'Instant Discovery', text: 'Find what\'s happening right now around you. No scheduling weeks in advance.' },
              { icon: ShieldCheck, title: 'Trust scores', text: 'Meet safely with our verified trust rating system and robust community moderation.' },
              { icon: MessageCircle, title: 'Live Chat', text: 'Coordinate instantly with event groups. Built-in real-time messaging.' }
            ].map((f, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-8 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center text-accent mb-6">
                  <f.icon size={24} />
                </div>
                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                <p className="text-muted leading-relaxed">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6 relative">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 relative h-[600px] w-full max-w-md mx-auto">
               <div className="absolute inset-0 bg-gradient-to-b from-accent/20 to-transparent rounded-[3rem] rotate-3 scale-105 blur-xl opacity-30" />
               <div className="absolute inset-0 bg-card rounded-[2.5rem] border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden flex flex-col">
                  {/* Mock Mobile UI Header */}
                  <div className="pt-12 px-6 pb-6 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-card border-b border-gray-100 dark:border-gray-800">
                    <h3 className="font-bold text-2xl">Create Event</h3>
                  </div>
                  <div className="flex-1 p-6 space-y-4">
                    <div className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                      <div className="h-12 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                    </div>
                    <div className="h-32 bg-gray-100 dark:bg-gray-800 rounded-xl" />
                    <div className="mt-8 flex justify-center">
                      <Button size="lg" className="w-full">Publish Now</Button>
                    </div>
                  </div>
               </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl md:text-5xl font-bold mb-10">From plan to meetup in seconds.</h2>
              
              <div className="space-y-8">
                {[
                  { step: '01', title: 'Create a plan', text: 'Want to grab a coffee or hit the gym? Post it in 10 seconds.' },
                  { step: '02', title: 'People join', text: 'Nearby users looking for something to do instantly discover your plan.' },
                  { step: '03', title: 'Meet up', text: 'Chat, share ETA, and hang out in real life. It\'s that simple.' }
                ].map((s, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-gray-300 to-gray-100 dark:from-gray-700 dark:to-gray-800 shrink-0">
                      {s.step}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{s.title}</h4>
                      <p className="text-muted">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-card py-12 px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold tracking-tight">VibeNow</span>
          </div>
          <div className="flex gap-6 text-sm text-muted font-medium">
            <a href="#" className="hover:text-text transition-colors">Privacy</a>
            <a href="#" className="hover:text-text transition-colors">Terms</a>
            <a href="#" className="hover:text-text transition-colors">Contact</a>
          </div>
          <p className="text-sm text-muted">&copy; {new Date().getFullYear()} VibeNow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
