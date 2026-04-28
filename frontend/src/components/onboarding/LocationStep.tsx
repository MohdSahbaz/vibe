import { MapPin, Navigation } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/Button';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function LocationStep({ data, updateData }: any) {
  const [loadingLocation, setLoadingLocation] = useState(false);

  const requestLocation = () => {
    setLoadingLocation(true);
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Free Nominatim OpenStreetMap API for MVP inverse geocoding
          const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          
          const address = res.data.address;
          const city = address.city || address.town || address.village || address.suburb || 'Unknown City';
          const country = address.country || 'Unknown Country';

          updateData({
            location: {
              lat: latitude,
              lng: longitude,
              name: city,
              country: country
            }
          });
          toast.success(`Location set: ${city}`);
        } catch (error) {
          console.error("Geocoding failed", error);
          // Fallback just coordinates if API fails
          updateData({
            location: {
              lat: latitude,
              lng: longitude,
              name: 'Current Location',
              country: 'Unknown'
            }
          });
          toast.success('Location coordinates saved!');
        } finally {
          setLoadingLocation(false);
        }
      },
      () => {
        toast.error('Location access denied. Please click the set manual city button instead.');
        setLoadingLocation(false);
      }
    );
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-3xl font-bold mb-3 tracking-tight">Where are you?</h2>
      <p className="text-muted mb-10">VibeNow uses your location to show live events happening nearby.</p>

      {data.location ? (
        <div className="bg-accent/10 border border-accent/20 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
           <MapPin size={48} className="text-accent mb-4" />
           <h3 className="text-xl font-bold text-text mb-1">{data.location.name}</h3>
           <p className="text-sm text-muted">{data.location.country}</p>
           
           <button onClick={() => updateData({ location: null })} className="mt-6 text-sm text-accent hover:underline">
             Change Location
           </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 bg-card rounded-2xl border border-gray-200 dark:border-gray-800">
           <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
             <Navigation size={28} className="text-blue-500" />
           </div>
           
           <h3 className="text-lg font-bold mb-2">Enable Location Services</h3>
           <p className="text-sm text-muted text-center max-w-xs mb-8">
             Allow location access to instantly discover vibes near you.
           </p>
           
           <Button onClick={requestLocation} isLoading={loadingLocation}>
             Allow Location Access
           </Button>
           
           {/* MVP Manual Override */}
           {!data.location && (
             <div className="mt-6 flex flex-col items-center w-full px-6">
               <span className="text-xs text-muted mb-2">Or enter city manually:</span>
               <div className="flex gap-2 w-full max-w-xs">
                 <input 
                   type="text" 
                   id="manual-city-input"
                   placeholder="e.g. Mumbai" 
                   className="bg-background px-4 py-2 w-full rounded-xl border border-gray-200 dark:border-gray-800 text-sm focus:outline-none focus:border-accent"
                 />
                 <Button 
                   size="sm"
                   onClick={() => {
                     const input = document.getElementById('manual-city-input') as HTMLInputElement;
                     if(input?.value.trim()) {
                       updateData({ location: { lat: 0, lng: 0, name: input.value.trim(), country: 'Manual' }});
                     }
                   }}
                 >
                   Set
                 </Button>
               </div>
             </div>
           )}
        </div>
      )}
    </div>
  );
}
