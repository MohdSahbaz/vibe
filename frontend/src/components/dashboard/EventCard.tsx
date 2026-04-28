import { motion } from 'framer-motion';
import { Users, Clock, MapPin } from 'lucide-react';
import { Button } from '../ui/Button';

export default function EventCard({ event, onJoin, userId }: any) {
  const isFull = event.spotsLeft <= 0;
  const isJoined = event.participants?.some((p: any) => p.userId === userId);
  const isHost = event.hostId === userId;

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-card rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm hover:shadow-premium dark:hover:shadow-premium-dark transition-all duration-300 flex flex-col"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <img 
            src={event.host.profile?.avatar || 'https://api.dicebear.com/7.x/notionists/svg?seed=fallback'} 
            className="w-10 h-10 rounded-full bg-gray-100"
          />
          <div>
            <div className="font-bold text-sm">{event.host.profile?.name || 'Someone'}</div>
            <div className="text-xs text-muted flex items-center gap-1">
              <Clock size={12} /> 
              Ends {new Date(new Date(event.startsAt).getTime() + event.durationMin * 60000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </div>
          </div>
        </div>
        <div className="bg-accent/10 text-accent px-3 py-1 rounded-full text-xs font-bold ring-1 ring-accent/20">
          {event.vibe}
        </div>
      </div>

      {/* Body */}
      <div className="mb-4 flex-1">
        <h3 className="text-lg font-bold mb-1 line-clamp-1">{event.title}</h3>
        {event.description && (
          <p className="text-sm text-muted line-clamp-2">{event.description}</p>
        )}
      </div>

      {/* Footer / Stats */}
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100 dark:border-gray-800/50">
        <div className="flex items-center gap-4 text-xs font-semibold text-muted">
          <div className="flex items-center gap-1.5">
            <Users size={14} className={isFull ? 'text-red-500' : 'text-green-500'} />
            <span className={isFull ? 'text-red-500' : ''}>{event.participants?.length || 0} / {event.spotsTotal}</span>
          </div>
          {event.locationName && (
            <div className="flex items-center gap-1.5 line-clamp-1">
              <MapPin size={14} />
              {event.locationName}
            </div>
          )}
        </div>

        {isJoined || isHost ? (
          <Button 
            size="sm" 
            variant="ghost"
            onClick={() => window.location.href = `/events/${event.id}/chat`}
            className="px-6 bg-accent/10 text-accent hover:bg-accent/20"
          >
            Open Chat
          </Button>
        ) : (
          <Button 
            size="sm" 
            variant={isFull ? 'ghost' : 'primary'} 
            disabled={isFull}
            onClick={() => onJoin(event.id)}
            className="px-6"
          >
            {isFull ? 'Full' : 'Join'}
          </Button>
        )}
      </div>
    </motion.div>
  );
}
