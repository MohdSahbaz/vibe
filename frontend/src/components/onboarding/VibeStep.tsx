export default function VibeStep({ data, updateData }: any) {
  const vibesList = [
    { id: 'Chill', desc: 'Relaxed, easy-going, deep chats' },
    { id: 'Adventurous', desc: 'Active, exploring, spontaneous' },
    { id: 'Productive', desc: 'Coworking, networking, focused' },
    { id: 'Social', desc: 'Parties, big groups, high energy' },
    { id: 'Foodie', desc: 'Restaurants, street food, cafes' }
  ];

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-3xl font-bold mb-3 tracking-tight">What's your core vibe?</h2>
      <p className="text-muted mb-10">Choose the one that describes you best right now.</p>

      <div className="space-y-3">
        {vibesList.map(v => {
          const isSelected = data.vibe === v.id;
          return (
            <div
              key={v.id}
              onClick={() => updateData({ vibe: v.id })}
              className={`p-4 rounded-2xl cursor-pointer border-2 transition-all ${
                isSelected 
                  ? 'border-accent bg-accent/5' 
                  : 'border-transparent bg-card hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <div className={`font-bold ${isSelected ? 'text-accent' : 'text-text'}`}>{v.id}</div>
              <div className="text-sm text-muted mt-1">{v.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
