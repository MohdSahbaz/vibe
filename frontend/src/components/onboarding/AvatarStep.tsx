// AvatarStep.tsx
import { ImagePlus } from 'lucide-react';

export default function AvatarStep({ data, updateData }: any) {
  // Temporary MVP mock list of avatars
  const mockAvatars = [
    'https://api.dicebear.com/7.x/notionists/svg?seed=Felix',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Jack',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Jasmine',
  ];

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-3xl font-bold mb-3 tracking-tight">Add a photo</h2>
      <p className="text-muted mb-10">Show your vibe. Pick an avatar or upload one later.</p>

      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="relative group cursor-pointer w-40 h-40 mb-8 rounded-full overflow-hidden border-4 border-card shadow-lg bg-gray-100 dark:bg-gray-800">
          {data.avatar ? (
            <img src={data.avatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted group-hover:text-accent transition-colors">
              <ImagePlus size={32} className="mb-2" />
              <span className="text-xs font-semibold">Select</span>
            </div>
          )}
        </div>

        <div className="flex gap-4">
          {mockAvatars.map((src, i) => (
            <div 
              key={i} 
              onClick={() => updateData({ avatar: src })}
              className={`w-16 h-16 rounded-full cursor-pointer transition-transform hover:scale-110 border-2 ${data.avatar === src ? 'border-accent' : 'border-transparent'}`}
            >
              <img src={src} className="w-full h-full rounded-full bg-gray-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
