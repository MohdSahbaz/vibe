import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function Profile() {
  const { id } = useParams<{ id: string }>(); // userId
  const navigate = useNavigate();
  const { token, user } = useAuth();
  
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get(`/api/profiles/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(res.data.profile);
      } catch (error) {
        toast.error('Profile not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id, token, navigate]);

  const [reportReason, setReportReason] = useState('');
  const [showReport, setShowReport] = useState(false);

  const handleReport = async () => {
    if (!reportReason.trim()) return;
    try {
      await api.post('/api/reports', {
        reportedId: id,
        reason: reportReason
      }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Report submitted securely.');
      setShowReport(false);
      setReportReason('');
    } catch {
      toast.error('Failed to submit report');
    }
  };

  const isMe = id === user?.id;

  if (loading) {
    return <div className="h-screen flex items-center justify-center">Loading Profile...</div>;
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="h-32 bg-gray-200 dark:bg-gray-800 relative">
         <button onClick={() => navigate(-1)} className="absolute top-6 left-6 w-10 h-10 bg-background/50 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-background/80 transition shadow-sm">
           <ArrowLeft size={20} />
         </button>
      </div>

      <div className="max-w-xl mx-auto px-6 flex flex-col items-center -mt-16">
         <div className="w-32 h-32 rounded-full border-4 border-background bg-card shadow-lg overflow-hidden shrink-0 mb-4 z-10 relative group">
           <img src={profile.avatar || 'https://api.dicebear.com/7.x/notionists/svg?seed=user'} className="w-full h-full object-cover" />
           {isMe && (
             <div 
               onClick={() => toast('Avatar editing MVP coming soon!')}
               className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity"
             >
               Edit
             </div>
           )}
         </div>

         <div className="flex items-center gap-2 mb-1">
           <h1 className="text-2xl font-bold">{profile.name}</h1>
           {profile.isVerified && <ShieldCheck size={20} className="text-accent" />}
         </div>
         
         <div className="flex items-center gap-3 text-sm text-muted mb-6">
           <span>{profile.age} yrs</span>
           {profile.gender && <span>• {profile.gender}</span>}
           <span>• Trust Score: {profile.trustScore.toFixed(0)}</span>
         </div>

         <div className="w-full bg-card rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm mb-6">
           <h3 className="font-bold mb-2">Bio</h3>
           <p className="text-sm text-muted mb-6">{profile.bio || 'This user prefers mystery.'}</p>

           <h3 className="font-bold mb-2">Interests</h3>
           <div className="flex flex-wrap gap-2 mb-6">
             {profile.interests?.map((i: any) => (
               <span key={i.id} className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full text-xs font-semibold">{i.name}</span>
             )) || <span className="text-muted text-sm">None selected</span>}
           </div>

           <h3 className="font-bold mb-2">Languages</h3>
           <div className="flex flex-wrap gap-2 text-sm text-muted">
             {profile.languages?.map((l: any) => l.name).join(', ') || 'English'}
           </div>
         </div>

         {!isMe && !showReport && (
           <button onClick={() => setShowReport(true)} className="text-red-500 font-semibold text-sm flex items-center gap-1.5 hover:underline decoration-red-500/30">
             <AlertTriangle size={16} /> Report User
           </button>
         )}

         {!isMe && showReport && (
           <div className="w-full bg-red-500/5 border border-red-500/20 p-4 rounded-xl flex flex-col gap-3">
             <span className="text-xs font-bold font-semibold text-red-500">Why are you reporting this user?</span>
             <input
               autoFocus
               type="text"
               value={reportReason}
               onChange={e => setReportReason(e.target.value)}
               placeholder="Harassment, scam, etc."
               className="bg-background px-3 py-2 rounded-lg text-sm border border-gray-200 dark:border-gray-800"
             />
             <div className="flex justify-end gap-2">
               <button onClick={() => setShowReport(false)} className="text-xs text-muted hover:text-text px-3 py-1">Cancel</button>
               <button onClick={handleReport} className="text-xs bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600">Submit</button>
             </div>
           </div>
         )}
      </div>
    </div>
  );
}
