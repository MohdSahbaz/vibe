import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

// Steps
import AvatarStep from '../components/onboarding/AvatarStep';
import BasicInfoStep from '../components/onboarding/BasicInfoStep';
import InterestsStep from '../components/onboarding/InterestsStep';
import VibeStep from '../components/onboarding/VibeStep';
import LanguagesStep from '../components/onboarding/LanguagesStep';
import BioStep from '../components/onboarding/BioStep';
import LocationStep from '../components/onboarding/LocationStep';

const steps = [
  'Avatar',
  'Basic Info',
  'Interests',
  'Vibe',
  'Languages',
  'Bio',
  'Location'
];

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('vibenow_onboarding');
    return saved ? JSON.parse(saved) : {
      avatar: '',
      age: '',
      gender: '',
      interests: [],
      vibe: '',
      languages: [],
      bio: '',
      location: null // { lat, lng, name, country }
    };
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { token, login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem('vibenow_onboarding', JSON.stringify(formData));
  }, [formData]);

  const updateData = (fields: Partial<typeof formData>) => {
    setFormData((prev: any) => ({ ...prev, ...fields }));
  };

  const API_CONFIG = { headers: { Authorization: `Bearer ${token}` } };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      submitOnboarding();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(s => s - 1);
  };

  const submitOnboarding = async () => {
    setIsSubmitting(true);
    try {
      // 1. Patch Profile (age, gender, bio, avatar, vibe)
      await api.patch('/api/profiles/me', {
        age: formData.age || undefined,
        gender: formData.gender,
        bio: formData.bio,
        avatar: formData.avatar,
        vibe: formData.vibe
      }, API_CONFIG);

      // 2. Post Interests
      if (formData.interests.length > 0) {
        await api.post('/api/profiles/me/interests', {
          interests: formData.interests
        }, API_CONFIG);
      }

      // 3. Post Languages
      if (formData.languages.length > 0) {
        await api.post('/api/profiles/me/languages', {
          languages: formData.languages
        }, API_CONFIG);
      }

      // 4. Complete
      await api.post('/api/profiles/me/complete', {
        cityInfo: formData.location
      }, API_CONFIG);

      toast.success('Profile created successfully! 🎉');
      localStorage.removeItem('vibenow_onboarding');
      
      // Update session locally to reflect isVerified
      if (user) {
        login(token!, { ...user, isVerified: true });
        navigate('/');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to save profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center pt-24 px-6 relative selection:bg-accent/30 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed top-[-20%] left-[-10%] w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-fuchsia-500/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Progress Bar */}
      <div className="w-full max-w-2xl absolute top-0 left-1/2 -translate-x-1/2 h-1.5 bg-gray-200 dark:bg-gray-800 z-50 rounded-b-full">
        <motion.div 
          className="h-full bg-gradient-to-r from-accent to-fuchsia-500 rounded-b-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="w-full max-w-xl z-10 relative flex-1 flex flex-col">
        <div className="text-sm font-semibold text-accent mb-2">Step {currentStep + 1} of {steps.length}</div>
        
        <div className="flex-1 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full flex-1"
            >
               {currentStep === 0 && <AvatarStep data={formData} updateData={updateData} />}
               {currentStep === 1 && <BasicInfoStep data={formData} updateData={updateData} />}
               {currentStep === 2 && <InterestsStep data={formData} updateData={updateData} />}
               {currentStep === 3 && <VibeStep data={formData} updateData={updateData} />}
               {currentStep === 4 && <LanguagesStep data={formData} updateData={updateData} />}
               {currentStep === 5 && <BioStep data={formData} updateData={updateData} />}
               {currentStep === 6 && <LocationStep data={formData} updateData={updateData} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Nav */}
        <div className="mt-8 mb-16 flex items-center justify-between">
          <Button variant="ghost" onClick={handleBack} disabled={currentStep === 0}>
            Back
          </Button>
          <Button onClick={handleNext} isLoading={isSubmitting}>
            {currentStep === steps.length - 1 ? "Start Vibing 🚀" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
