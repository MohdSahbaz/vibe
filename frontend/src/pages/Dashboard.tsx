 import { useState, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { Plus, Navigation } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/dashboard/EventCard';
import CreateEventModal from '../components/dashboard/CreateEventModal';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import NotificationDropdown from '../components/ui/NotificationDropdown';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { user, token } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterVibe, setFilterVibe] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [counts, setCounts] = useState<any>({});

  const API_CONFIG = { headers: { Authorization: `Bearer ${token}` } };
  const vibes = ['All', 'Chill', 'Adventurous', 'Productive', 'Social', 'Foodie'];

  const fetchEvents = async (selectedVibe = filterVibe, isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const url = selectedVibe && selectedVibe !== 'All' 
        ? `/api/events?vibe=${selectedVibe}`
        : `/api/events`;
      const res = await api.get(url, API_CONFIG);
      setEvents(res.data.events);
      if (res.data.counts) setCounts(res.data.counts);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load events');
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(filterVibe, false);
    // Setting up a polling mechanism for 'spontaneous' refreshing every 15s can be added here
    const interval = setInterval(() => fetchEvents(filterVibe, true), 15000);
    return () => clearInterval(interval);
  }, [filterVibe]);

  const handleCreateMenu = async (eventData: any) => {
    try {
      await api.post('/api/events', eventData, API_CONFIG);
      toast.success('Vibe Deployed! 🚀');
      fetchEvents();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    }
  };

  const handleJoin = async (eventId: string) => {
    try {
      await api.post(`/api/events/${eventId}/join`, {}, API_CONFIG);
      toast.success('Joined successfully!');
      // Optimistic update:
      setEvents((prev: any) => 
        prev.map((ev: any) => {
          if (ev.id === eventId) {
            return {
              ...ev,
              participants: [...ev.participants, { userId: user!.id }]
            };
          }
          return ev;
        })
      );
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to join');
    }
  };

  return (
    <div className="min-h-screen bg-background text-text selection:bg-accent/30 flex flex-col pb-24 sm:pb-10">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-[1440px] mx-auto px-4 h-16 flex items-center justify-between gap-2 overflow-hidden">
          <div className="flex items-center gap-3 shrink-0">
             <img src={user?.avatar || 'https://api.dicebear.com/7.x/notionists/svg?seed=fallback'} className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-100" />
             <div className="hidden sm:block font-bold">VibeNow Dashboard</div>
          </div>
          
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-semibold bg-card px-2 sm:px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 flex-1 justify-center whitespace-nowrap overflow-hidden">
            <Navigation size={14} className="text-accent shrink-0" />
            <span className="truncate">Discovering Live Events</span>
          </div>

          <div className="flex items-center gap-1 sm:gap-4 shrink-0">
             <ThemeToggle />
             <NotificationDropdown />
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-4 pt-6 sm:pt-8">
        
        {/* Mobile Vibe Dropdown */}
        <div className="block sm:hidden w-full mb-6 relative">
           <select 
             value={filterVibe || 'All'}
             onChange={(e) => setFilterVibe(e.target.value === 'All' ? '' : e.target.value)}
             className="w-full h-12 rounded-xl bg-card border border-gray-200 dark:border-gray-800 px-4 font-bold text-sm focus:ring-2 focus:ring-accent outline-none appearance-none"
           >
             {vibes.map(v => <option key={v} value={v}>{v}{counts[v] ? ` (${counts[v]})` : ''}</option>)}
           </select>
           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted">
             <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
           </div>
        </div>

        {/* Desktop Horizontal Vibe Filters */}
        <div className="hidden sm:flex gap-2 overflow-x-auto pb-4 mb-4 hide-scrollbar">
           {vibes.map(v => (
             <button
               key={v}
               onClick={() => setFilterVibe(v === 'All' ? '' : v)}
               className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold transition-all border ${
                 (filterVibe === v || (filterVibe === '' && v === 'All'))
                 ? 'border-accent bg-accent/10 text-accent' 
                 : 'border-transparent bg-card text-muted hover:bg-gray-100 dark:hover:bg-gray-800'
               }`}
             >
               {v}{counts[v] ? ` (${counts[v]})` : ''}
             </button>
           ))}
        </div>

        {/* Live Event Feed */}
        {loading && events.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-48 bg-card rounded-2xl animate-pulse border border-gray-200 dark:border-gray-800" />
            ))}
          </div>
        ) : events.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
          >
            {events.map((ev: any) => (
               <EventCard key={ev.id} event={ev} onJoin={handleJoin} userId={user?.id} />
            ))}
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
             <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center mb-6">
               <span className="text-3xl text-muted">😴</span>
             </div>
             <h3 className="text-xl font-bold mb-2">It's a bit quiet right now.</h3>
             <p className="text-muted max-w-sm mb-6">No {filterVibe !== 'All' ? filterVibe : ''} vibes happening instantly around you. Be the first to start something!</p>
             <button 
               onClick={() => setIsModalOpen(true)}
               className="text-accent font-bold hover:underline"
             >
               Host a vibe yourself
             </button>
          </div>
        )}

      </main>

      {/* Floating Action Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 w-14 h-14 bg-gradient-to-tr from-accent to-fuchsia-500 rounded-full flex items-center justify-center text-white shadow-premium dark:shadow-premium-dark z-40 hover:rotate-90 transition-all duration-300"
      >
         <Plus size={24} />
      </motion.button>

      {/* Create Event Slide Over */}
      <CreateEventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCreate={handleCreateMenu} 
      />
    </div>
  );
}
