import { useState } from 'react';
import { Plus } from 'lucide-react';

export default function LanguagesStep({ data, updateData }: any) {
  const [customLanguage, setCustomLanguage] = useState('');
  
  const languagesList = [
    ...new Set([
      'English', 'Spanish', 'French', 'German', 'Hindi',
      'Mandarin', 'Japanese', 'Korean', 'Arabic', 'Portuguese',
      'Italian', 'Russian', 'Dutch', 'Turkish',
      ...data.languages.filter((l: string) => !['English', 'Spanish', 'French', 'German', 'Hindi', 'Mandarin', 'Japanese', 'Korean', 'Arabic', 'Portuguese', 'Italian', 'Russian', 'Dutch', 'Turkish'].includes(l))
    ])
  ];

  const handleToggle = (item: string) => {
    const current = new Set(data.languages);
    if (current.has(item)) current.delete(item);
    else current.add(item);
    updateData({ languages: Array.from(current) });
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-3xl font-bold mb-3 tracking-tight">Languages</h2>
      <p className="text-muted mb-10">What languages do you speak? (Select all that apply)</p>

      <div className="flex flex-wrap gap-3">
        {languagesList.map(item => {
          const isSelected = data.languages.includes(item);
          return (
            <button
              key={item}
              onClick={() => handleToggle(item)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                isSelected 
                  ? 'bg-violet-500 text-white shadow-md shadow-violet-500/30' 
                  : 'bg-card border border-gray-200 dark:border-gray-800 text-muted hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        <label className="text-sm font-bold text-muted block mb-2">Don't see your language?</label>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="e.g. Marathi" 
            value={customLanguage}
            onChange={e => setCustomLanguage(e.target.value)}
            className="bg-card flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 focus:outline-none focus:border-accent"
            onKeyDown={e => {
              if (e.key === 'Enter' && customLanguage.trim()) {
                e.preventDefault();
                handleToggle(customLanguage.trim());
                setCustomLanguage('');
              }
            }}
          />
          <button 
            type="button"
            onClick={() => {
               if(customLanguage.trim()){
                 handleToggle(customLanguage.trim());
                 setCustomLanguage('');
               }
            }}
            className="bg-accent text-white px-4 py-3 rounded-xl hover:bg-accent/90 transition flex items-center justify-center shrink-0"
          >
             <Plus size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
