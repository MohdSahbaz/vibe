import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Clock, Users, AlertTriangle, Check, X, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import EventChatPanel from '../components/chat/EventChatPanel';

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [joinState, setJoinState] = useState<'idle' | 'pending' | 'joined'>('idle');
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [showReport, setShowReport] = useState(false);

  const isMobile = () => window.innerWidth < 1024;

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/api/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ev = res.data.event;
      setEvent(ev);

      // Detect current user's participant status
      const myParticipant = ev.participants?.find((p: any) => p.user?.id === user?.id);
      if (myParticipant) {
        setJoinState(myParticipant.status === 'JOINED' ? 'joined' : 'pending');
      }
    } catch {
      toast.error('Failed to load event details');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvent(); }, [id, token]);

  const handleJoinRequest = async () => {
    try {
      await api.post(`/api/events/${id}/join`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJoinState('pending');
      toast.success('Join request sent! Waiting for host approval 🙏');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send request');
    }
  };

  const handleOpenChat = () => {
    if (isMobile()) {
      navigate(`/events/${id}/chat`);
    } else {
      setShowChat(prev => !prev);
    }
  };

  const handleApprove = async (participantUserId: string) => {
    setApprovingId(participantUserId);
    try {
      await api.put(
        `/api/events/${id}/participants/${participantUserId}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Participant approved! ✅');
      await fetchEvent();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (participantUserId: string) => {
    setRejectingId(participantUserId);
    try {
      await api.delete(
        `/api/events/${id}/participants/${participantUserId}/reject`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Request rejected');
      await fetchEvent();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject');
    } finally {
      setRejectingId(null);
    }
  };

  const handleReport = async () => {
    if (!reportReason.trim()) return;
    try {
      await api.post('/api/reports', {
        eventId: id, reason: reportReason
      }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Report submitted for review.');
      setShowReport(false);
      setReportReason('');
    } catch {
      toast.error('Failed to submit report');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isFull = event?.spotsLeft <= 0;
  const isHost = event?.host?.id === user?.id;

  const joinedParticipants = event?.participants?.filter((p: any) => p.status === 'JOINED') || [];
  const pendingParticipants = event?.participants?.filter((p: any) => p.status === 'PENDING') || [];

  const canAccessChat = isHost || joinState === 'joined';

  return (
    <div className={`min-h-screen bg-background flex flex-col lg:flex-row`}>
      {/* Main Event Details */}
      <div className={`flex-1 pb-20 transition-all duration-300 ${showChat ? 'lg:w-[calc(100%-420px)]' : 'w-full'}`}>
        {/* Hero Banner */}
        <div className="h-40 sm:h-48 bg-gradient-to-r from-accent/20 to-fuchsia-500/20 relative shrink-0">
          <button
            onClick={() => navigate(-1)}
            className="absolute top-5 left-5 w-9 h-9 bg-background/60 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-background/80 transition shadow-sm"
          >
            <ArrowLeft size={18} />
          </button>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-10 relative z-10">
          {/* Main card */}
          <div className="bg-card rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-xl border border-gray-200 dark:border-gray-800 mb-6">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="bg-accent/10 text-accent px-3 py-1 rounded-full text-xs font-bold ring-1 ring-accent/20">
                    {event.vibe}
                  </span>
                  <span className="text-xs font-semibold text-muted flex items-center gap-1">
                    <Clock size={12} /> Ends in {Math.round(event.durationMin / 60)} hrs
                  </span>
                  {event.address && (
                    <span className="text-xs text-muted truncate max-w-[200px]">📍 {event.address}</span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2 leading-tight">{event.title}</h1>
                <p className="text-muted text-sm line-clamp-3">{event.description || 'No additional details provided.'}</p>
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col gap-2 w-full sm:w-auto shrink-0">
                {canAccessChat ? (
                  <Button onClick={handleOpenChat} className="w-full sm:w-40 flex items-center justify-center gap-2">
                    <MessageCircle size={16} />
                    {showChat && !isMobile() ? 'Close Chat' : 'Open Chat'}
                  </Button>
                ) : isHost ? null : (
                  <>
                    {joinState === 'idle' && (
                      <Button
                        disabled={isFull}
                        onClick={handleJoinRequest}
                        className="w-full sm:w-40"
                      >
                        {isFull ? 'Event Full' : 'Request to Join'}
                      </Button>
                    )}
                    {joinState === 'pending' && (
                      <div className="w-full sm:w-40 h-10 flex items-center justify-center gap-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm font-bold border border-amber-500/20">
                        <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                        Request Sent
                      </div>
                    )}
                  </>
                )}

                {/* Report */}
                {!isHost && (
                  !showReport ? (
                    <button
                      onClick={() => setShowReport(true)}
                      className="text-xs text-muted hover:text-red-500 flex items-center justify-center gap-1 transition-colors mt-1"
                    >
                      <AlertTriangle size={11} /> Report Event
                    </button>
                  ) : (
                    <div className="w-full bg-red-500/5 border border-red-500/20 p-3 rounded-xl flex flex-col gap-2">
                      <span className="text-[10px] uppercase font-bold text-red-500">Why are you reporting?</span>
                      <input
                        autoFocus
                        type="text"
                        value={reportReason}
                        onChange={e => setReportReason(e.target.value)}
                        className="bg-background px-2 py-1.5 rounded-lg text-xs border border-gray-200 dark:border-gray-800 outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setShowReport(false)} className="text-[10px] text-muted px-2 py-1">Cancel</button>
                        <button onClick={handleReport} className="text-[10px] bg-red-500 text-white px-2 py-1 rounded-md">Submit</button>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Host — Join Requests (Host only) */}
          {isHost && pendingParticipants.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base font-bold mb-3 flex items-center gap-2 text-amber-500">
                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                Join Requests ({pendingParticipants.length})
              </h3>
              <div className="space-y-3">
                {pendingParticipants.map((p: any) => (
                  <div
                    key={p.user?.id}
                    className="flex items-center gap-3 bg-amber-500/5 border border-amber-500/20 p-3 sm:p-4 rounded-2xl"
                  >
                    <img
                      src={p.user?.profile?.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${p.user?.id}`}
                      className="w-10 h-10 rounded-full shrink-0"
                      alt=""
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{p.user?.profile?.name || 'User'}</div>
                      <div className="text-xs text-amber-600 dark:text-amber-400">Wants to join</div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => handleApprove(p.user?.id)}
                        disabled={approvingId === p.user?.id}
                        className="w-9 h-9 flex items-center justify-center rounded-full bg-green-500/10 hover:bg-green-500/20 text-green-600 dark:text-green-400 transition disabled:opacity-50"
                      >
                        {approvingId === p.user?.id
                          ? <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                          : <Check size={16} />}
                      </button>
                      <button
                        onClick={() => handleReject(p.user?.id)}
                        disabled={rejectingId === p.user?.id}
                        className="w-9 h-9 flex items-center justify-center rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-500 transition disabled:opacity-50"
                      >
                        {rejectingId === p.user?.id
                          ? <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                          : <X size={16} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Roster */}
          <h3 className="text-base sm:text-xl font-bold mb-4 flex items-center gap-2">
            <Users size={18} className="text-accent" />
            Roster ({joinedParticipants.length} / {event.spotsTotal})
          </h3>

          <div className="space-y-3">
            {/* Host */}
            <div
              onClick={() => navigate(`/profiles/${event.host.id}`)}
              className="flex items-center gap-3 bg-accent/5 border border-accent/20 p-4 rounded-2xl cursor-pointer hover:bg-accent/10 transition"
            >
              <img
                src={event.host.profile?.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${event.host.id}`}
                className="w-11 h-11 rounded-full shrink-0"
                alt=""
              />
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm flex items-center gap-2 flex-wrap">
                  {event.host.profile?.name}
                  <span className="text-[10px] bg-accent text-white px-2 py-0.5 rounded-full">Host</span>
                </div>
                <div className="text-xs text-muted truncate">{event.host.profile?.bio || 'Mystery vibe architect.'}</div>
              </div>
            </div>

            {/* Joined Participants */}
            {joinedParticipants.map((p: any) => (
              <div
                key={p.user?.id}
                onClick={() => navigate(`/profiles/${p.user?.id}`)}
                className="flex items-center gap-3 bg-card border border-gray-200 dark:border-gray-800 p-4 rounded-2xl cursor-pointer hover:border-gray-300 dark:hover:border-gray-600 transition"
              >
                <img
                  src={p.user?.profile?.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${p.user?.id}`}
                  className="w-11 h-11 rounded-full shrink-0"
                  alt=""
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm">{p.user?.profile?.name}</div>
                  <div className="text-xs text-muted">Joined</div>
                </div>
              </div>
            ))}

            {joinedParticipants.length === 0 && (
              <p className="text-sm text-muted text-center py-6">No participants yet. Be the first to request!</p>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Chat Sidebar */}
      {showChat && (
        <div className="hidden lg:flex flex-col w-[420px] h-screen sticky top-0 border-l border-gray-200 dark:border-gray-800 bg-background shrink-0">
          <div className="h-14 px-4 flex items-center gap-3 border-b border-gray-200 dark:border-gray-800 shrink-0">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="font-bold text-sm">Live Vibe Chat</span>
            <span className="text-xs text-green-500 font-semibold">Secure Room</span>
          </div>
          <div className="flex-1 overflow-hidden">
            <EventChatPanel eventId={id!} token={token} user={user} />
          </div>
        </div>
      )}
    </div>
  );
}
