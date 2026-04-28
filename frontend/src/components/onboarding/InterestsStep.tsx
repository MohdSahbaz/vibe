export default function InterestsStep({ data, updateData }: any) {
  const interestsList = [
    'Coffee', 'Foodie', 'Cocktails', 'Movies', 'Tech/Coding',
    'Fitness', 'Gym', 'Yoga', 'Running', 'Board Games',
    'Gaming', 'Startups', 'Reading', 'Music', 'Festivals',
    'Photography', 'Travel', 'Art', 'Pets', 'Cycling'
  ];

  const handleToggle = (item: string) => {
    const current = new Set(data.interests);
    if (current.has(item)) current.delete(item);
    else if (current.size < 5) current.add(item);
    updateData({ interests: Array.from(current) });
  };

  return (
    <div className="flex flex-col h-full">
      <h2 className="text-3xl font-bold mb-3 tracking-tight">Your interests</h2>
      <p className="text-muted mb-10">Select up to 5 things you love doing.</p>

      <div className="flex flex-wrap gap-3">
        {interestsList.map(item => {
          const isSelected = data.interests.includes(item);
          return (
            <button
              key={item}
              onClick={() => handleToggle(item)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                isSelected 
                  ? 'bg-fuchsia-500 text-white shadow-md shadow-fuchsia-500/30' 
                  : 'bg-card border border-gray-200 dark:border-gray-800 text-muted hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
