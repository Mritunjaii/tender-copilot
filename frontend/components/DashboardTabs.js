export default function DashboardTabs({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'recommended', label: '⭐ Recommended Tenders', desc: 'Matched to your profile' },
    { id: 'all',         label: '📄 All Tenders',         desc: 'Browse all active tenders' },
  ];

  return (
    <div className="flex gap-1 bg-gray-900/80 border border-gray-800 rounded-2xl p-1 w-fit mb-6">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            activeTab === tab.id
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
