import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import EventChatPanel from '../components/chat/EventChatPanel';

export default function EventChat() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="h-14 px-4 flex items-center gap-3 bg-background/90 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 z-10 shrink-0">
        <button
          onClick={() => navigate(-1)}
          className="p-2 -ml-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <div className="font-bold text-sm">Live Vibe Chat</div>
          <div className="text-xs text-green-500 font-semibold flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse inline-block" />
            Secure Room
          </div>
        </div>
      </header>

      {/* Chat Panel fills rest of screen */}
      <div className="flex-1 overflow-hidden">
        <EventChatPanel eventId={id!} token={token} user={user} />
      </div>
    </div>
  );
}
