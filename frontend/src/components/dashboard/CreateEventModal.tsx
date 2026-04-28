import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { X, MapPin, Navigation, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function CreateEventModal({ isOpen, onClose, onCreate }: any) {
  const [formData, setFormData] = useState({
    title: '',
    vibe: 'Chill',
    maxSpots: '4',
    hours: '24',
    description: '',
    locationName: '',
    lat: 0,
    lng: 0,
  });
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const vibes = ['Chill', 'Adventurous', 'Productive', 'Social', 'Foodie'];

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!formData.locationName.trim()) {
      setGpsError('Please set a location before posting.');
      return;
    }
    setLoading(true);
    await onCreate(formData);
    setLoading(false);
    // Reset form
    setFormData({ title: '', vibe: 'Chill', maxSpots: '4', hours: '24', description: '', locationName: '', lat: 0, lng: 0 });
    setGpsError('');
    onClose();
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        // Reverse geocode using free Nominatim API
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const address = data.display_name
            ? data.display_name.split(',').slice(0, 3).join(',').trim()
            : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          setFormData(prev => ({ ...prev, locationName: address, lat: latitude, lng: longitude }));
        } catch {
          // Fallback to coordinates if reverse geocode fails
          setFormData(prev => ({
            ...prev,
            locationName: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            lat: latitude,
            lng: longitude
          }));
        }
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === 1) setGpsError('Location permission denied. Please type your location.');
        else setGpsError('Could not get your location. Please type it manually.');
      },
      { timeout: 10000 }
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 pointer-events-auto"
          />
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[460px] bg-card shadow-2xl z-50 flex flex-col pointer-events-auto border-l border-gray-200 dark:border-gray-800"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800/50 shrink-0">
              <div>
                <h2 className="text-xl font-bold">Host a Vibe</h2>
                <p className="text-xs text-muted mt-0.5">Create a spontaneous plan</p>
              </div>
              <button onClick={onClose} className="p-2 bg-gray-100 dark:bg-gray-800 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 p-6 overflow-y-auto no-scrollbar space-y-5">

              {/* Title */}
              <Input
                label="What's the plan?"
                placeholder="e.g. Coffee at Starbucks"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                maxLength={40}
              />

              {/* Vibe Selector */}
              <div>
                <label className="block text-sm font-medium text-text mb-2 ml-1">Vibe</label>
                <div className="flex flex-wrap gap-2">
                  {vibes.map(v => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setFormData({ ...formData, vibe: v })}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                        formData.vibe === v
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-transparent bg-gray-100 dark:bg-gray-800 text-muted hover:bg-gray-200'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Location Picker */}
              <div>
                <label className="block text-sm font-medium text-text mb-2 ml-1">Location</label>
                <div className="space-y-2">
                  {/* GPS Button */}
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={gpsLoading}
                    className="w-full h-11 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-accent/40 hover:border-accent hover:bg-accent/5 text-accent text-sm font-semibold transition-all disabled:opacity-60"
                  >
                    {gpsLoading ? (
                      <><Loader2 size={16} className="animate-spin" /> Getting location...</>
                    ) : (
                      <><Navigation size={16} /> Use My Current Location</>
                    )}
                  </button>

                  {/* Manual Text Input */}
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                      type="text"
                      placeholder="Or type a place / address..."
                      value={formData.locationName}
                      onChange={e => setFormData({ ...formData, locationName: e.target.value })}
                      className="w-full h-12 pl-9 pr-4 rounded-xl bg-white dark:bg-[#121826] border border-gray-200 dark:border-gray-800 text-sm focus:ring-2 focus:ring-accent outline-none transition-shadow"
                    />
                  </div>

                  {/* GPS resolved address preview */}
                  {formData.lat !== 0 && formData.lng !== 0 && (
                    <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400 bg-green-500/10 px-3 py-1.5 rounded-lg">
                      <Navigation size={12} />
                      <span className="truncate">GPS: {formData.lat.toFixed(4)}, {formData.lng.toFixed(4)}</span>
                    </div>
                  )}

                  {/* Error */}
                  {gpsError && (
                    <p className="text-xs text-red-500 ml-1">{gpsError}</p>
                  )}
                </div>
              </div>

              {/* Spots + Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2 ml-1">Total Spots</label>
                  <select
                    value={formData.maxSpots}
                    onChange={e => setFormData({ ...formData, maxSpots: e.target.value })}
                    className="w-full h-12 rounded-xl bg-white dark:bg-[#121826] border border-gray-200 dark:border-gray-800 px-4 text-sm focus:ring-2 focus:ring-accent outline-none"
                  >
                    {[2, 3, 4, 5, 6, 8, 10, 20].map(n => <option key={n} value={n}>{n} People</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2 ml-1">Expires In</label>
                  <select
                    value={formData.hours}
                    onChange={e => setFormData({ ...formData, hours: e.target.value })}
                    className="w-full h-12 rounded-xl bg-white dark:bg-[#121826] border border-gray-200 dark:border-gray-800 px-4 text-sm focus:ring-2 focus:ring-accent outline-none"
                  >
                    <option value="1">1 Hour</option>
                    <option value="3">3 Hours</option>
                    <option value="12">12 Hours</option>
                    <option value="24">24 Hours</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-text mb-2 ml-1">Details (Optional)</label>
                <textarea
                  placeholder="Any extra info..."
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full h-24 rounded-xl bg-white dark:bg-[#121826] border border-gray-200 dark:border-gray-800 p-4 text-sm focus:ring-2 focus:ring-accent outline-none resize-none"
                />
              </div>

              <Button type="submit" size="lg" className="w-full mt-2" isLoading={loading}>
                Deploy Vibe 🚀
              </Button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
