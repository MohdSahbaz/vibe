// BasicInfoStep.tsx
import { Input } from '../ui/Input';

export default function BasicInfoStep({ data, updateData }: any) {
  return (
    <div className="flex flex-col h-full">
      <h2 className="text-3xl font-bold mb-3 tracking-tight">Basic info</h2>
      <p className="text-muted mb-10">A few details to help match you with the right events.</p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-text mb-1.5 ml-1">How old are you?</label>
          <Input 
            type="number" 
            placeholder="e.g. 24" 
            value={data.age} 
            onChange={e => updateData({ age: e.target.value })}
            min="18"
            max="100"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-text mb-3 ml-1">Identify as (Optional)</label>
           <div className="grid grid-cols-2 gap-4">
             {['Male', 'Female', 'Non-Binary', 'Prefer not to say'].map(g => (
               <button
                 key={g}
                 onClick={() => updateData({ gender: g })}
                 className={`h-12 rounded-xl text-sm font-medium transition-colors border ${data.gender === g ? 'bg-accent/10 border-accent text-accent' : 'bg-card border-gray-200 dark:border-gray-800 text-muted hover:border-gray-300 dark:hover:border-gray-600'}`}
               >
                 {g}
               </button>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
