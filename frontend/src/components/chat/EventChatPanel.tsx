import { useState, useEffect, useRef, useCallback } from 'react';
import api, { SOCKET_URL } from '../../lib/api';
import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Send, Wifi, WifiOff } from 'lucide-react';
import { Button } from '../ui/Button';

interface EventChatPanelProps {
  eventId: string;
  token: string | null;
  user: any;
}

export default function EventChatPanel({ eventId, token, user }: EventChatPanelProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  // Guard: track if history already loaded so socket doesn't get overwritten
  const historyLoaded = useRef(false);

  // Deduplicate by id — socket confirms replace optimistic ones
  const mergeMessage = useCallback((incoming: any) => {
    setMessages(prev => {
      // If we already have the real message, skip
      if (prev.some(m => m.id && m.id === incoming.id)) return prev;
      // Remove any matching temp optimistic entry by content + sender
      const filtered = prev.filter(m => !(m._temp && m.content === incoming.content && m.sender?.id === incoming.sender?.id));
      return [...filtered, incoming];
    });
  }, []);

  // Fetch message history — runs only once on mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/api/events/${eventId}/messages`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!historyLoaded.current) {
          setMessages(res.data.messages || []);
          historyLoaded.current = true;
        }
      } catch (error: any) {
        const msg = error.response?.data?.message;
        if (msg) toast.error(msg);
      } finally {
        setLoading(false);
      }
    };
    if (token && eventId) fetchHistory();
  }, [eventId, token]);

  // Socket connection — separate lifecycle
  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('join-room', eventId);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.error('[Socket] Connection error:', err.message);
      setConnected(false);
      // Only show toast if it's an auth error, not transient network errors
      if (err.message?.includes('Authentication')) {
        toast.error('Chat auth failed — please refresh');
      }
    });

    socket.on('receive-message', (newMessage: any) => {
      // Mark history as loaded so future re-fetches don't overwrite
      historyLoaded.current = true;
      setLoading(false);
      mergeMessage(newMessage);
    });

    socket.on('error', (errMsg: string) => {
      toast.error(errMsg || 'Chat error');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [eventId, token, mergeMessage]);

  // Auto-scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || !socketRef.current) return;

    // Optimistic UI — add temp message instantly so sender sees it
    const tempMsg = {
      _temp: true,
      id: null,
      content: trimmed,
      createdAt: new Date().toISOString(),
      sender: {
        id: user?.id,
        profile: { name: user?.profile?.name || 'You', avatar: user?.avatar }
      }
    };
    setMessages(prev => [...prev, tempMsg]);
    setInputText('');

    socketRef.current.emit('send-message', { eventId, content: trimmed });
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Connection indicator */}
      <div className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium transition-all ${
        connected ? 'text-green-500 bg-green-500/5' : 'text-amber-500 bg-amber-500/5'
      }`}>
        {connected
          ? <><Wifi size={11} /> Connected</>
          : <><WifiOff size={11} /> Connecting...</>}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center select-none">
            <span className="text-4xl mb-3">💬</span>
            <h3 className="font-bold text-base mb-1">It's quiet here.</h3>
            <p className="text-muted text-sm">Be the first to say hi!</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.sender?.id === user?.id;
            const isTemp = !!msg._temp;
            return (
              <div key={msg.id || `temp-${i}`} className={`flex gap-2 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                {!isMe && (
                  <img
                    src={msg.sender?.profile?.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${msg.sender?.id || 'anon'}`}
                    className="w-7 h-7 rounded-full bg-gray-100 shrink-0 mt-1"
                    alt=""
                  />
                )}
                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {!isMe && (
                    <span className="text-[11px] font-semibold text-muted ml-1 mb-0.5">
                      {msg.sender?.profile?.name}
                    </span>
                  )}
                  <div className={`py-2 px-3.5 rounded-2xl text-sm transition-opacity ${
                    isTemp ? 'opacity-60' : 'opacity-100'
                  } ${
                    isMe
                      ? 'bg-accent text-white rounded-tr-none shadow-sm shadow-accent/20'
                      : 'bg-card border border-gray-200 dark:border-gray-800 rounded-tl-none'
                  }`}>
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-muted mt-0.5 opacity-70">
                    {isTemp ? 'Sending...' : new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-3 border-t border-gray-200 dark:border-gray-800 flex gap-2 bg-background shrink-0">
        <input
          type="text"
          placeholder="Message to the group..."
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          className="flex-1 h-11 bg-card border border-gray-200 dark:border-gray-800 rounded-full px-4 text-sm outline-none focus:ring-2 focus:ring-accent transition-shadow"
        />
        <Button
          type="submit"
          disabled={!inputText.trim() || !connected}
          className="h-11 w-11 rounded-full !p-0 flex items-center justify-center shrink-0"
        >
          <Send size={16} className="translate-x-[-1px]" />
        </Button>
      </form>
    </div>
  );
}
