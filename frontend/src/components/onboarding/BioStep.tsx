export default function BioStep({ data, updateData }: any) {
  return (
    <div className="flex flex-col h-full">
      <h2 className="text-3xl font-bold mb-3 tracking-tight">Write a short bio</h2>
      <p className="text-muted mb-10">Tell people a little bit about yourself.</p>

      <div className="flex-1">
        <textarea
          value={data.bio}
          onChange={(e) => updateData({ bio: e.target.value })}
          placeholder="e.g. I love exploring new cafes, running on weekends, and building cool tech projects."
          className="w-full h-40 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#121826] p-4 text-sm resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors"
          maxLength={300}
        />
        <div className="text-right text-xs text-muted mt-2">
          {data.bio.length} / 300
        </div>
      </div>
    </div>
  );
}
