const SECTORS = [
  'All Sectors', 'IT Services', 'Construction', 'Healthcare', 'Renewable Energy',
  'Telecom', 'Education', 'Defence', 'Agriculture', 'Environmental',
  'Manufacturing', 'Consulting', 'Logistics', 'Finance',
];

const STATES = [
  'All States', 'Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu',
  'Gujarat', 'Rajasthan', 'Bihar', 'Uttar Pradesh', 'West Bengal',
  'Telangana', 'Kerala', 'Punjab', 'Haryana', 'Madhya Pradesh',
];

const DEADLINES = [
  { label: 'Any Deadline',  value: 'all' },
  { label: 'Next 7 days',   value: '7'   },
  { label: 'Next 15 days',  value: '15'  },
  { label: 'Next 30 days',  value: '30'  },
  { label: 'Next 60 days',  value: '60'  },
];

export default function TenderFilters({ filters, onChange }) {
  const { sector = 'All Sectors', state = 'All States', deadline = 'all' } = filters;

  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-300">🎛️ Filters</h3>

      {/* Sector */}
      <div>
        <label className="text-xs text-gray-500 mb-2 block">Sector</label>
        <div className="flex flex-wrap gap-1.5">
          {SECTORS.map((s) => (
            <button
              key={s}
              onClick={() => update('sector', s)}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
                sector === s
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white hover:border-gray-500'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* State */}
      <div>
        <label className="text-xs text-gray-500 mb-1.5 block">State / Location</label>
        <select
          value={state}
          onChange={(e) => update('state', e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
        >
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Deadline */}
      <div>
        <label className="text-xs text-gray-500 mb-1.5 block">Deadline</label>
        <div className="flex gap-2 flex-wrap">
          {DEADLINES.map((d) => (
            <button
              key={d.value}
              onClick={() => update('deadline', d.value)}
              className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${
                deadline === d.value
                  ? 'bg-gray-700 border-gray-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reset */}
      <button
        onClick={() => onChange({ sector: 'All Sectors', state: 'All States', deadline: 'all' })}
        className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
      >
        Reset filters
      </button>
    </div>
  );
}
