import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import TenderCard from '../components/TenderCard';
import TenderSummary from '../components/TenderSummary';
import { getAllTenders, seedTenders } from '../services/api';

const SECTORS = [
  'All', 'IT Services', 'Construction', 'Healthcare', 'Renewable Energy',
  'Telecom', 'Education', 'Defence', 'Agriculture', 'Environmental',
  'Manufacturing', 'Consulting',
];

export default function TendersPage() {
  const router = useRouter();
  const [tenders, setTenders]           = useState([]);
  const [selected, setSelected]         = useState(null);
  const [loading, setLoading]           = useState(true);
  const [seeding, setSeeding]           = useState(false);
  const [search, setSearch]             = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('Active');
  const [page, setPage]                 = useState(1);
  const [totalPages, setTotalPages]     = useState(1);
  const [total, setTotal]               = useState(0);

  useEffect(() => {
    fetchTenders();
  }, [search, sectorFilter, statusFilter, page]);

  useEffect(() => {
    // If id param is given, select that tender
    if (router.query.id && tenders.length > 0) {
      const t = tenders.find((t) => t._id === router.query.id);
      if (t) setSelected(t);
    }
  }, [router.query.id, tenders]);

  const fetchTenders = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        ...(sectorFilter !== 'All' && { sector: sectorFilter }),
        ...(statusFilter !== 'All' && { status: statusFilter }),
        ...(search && { search }),
      };
      const res = await getAllTenders(params);
      setTenders(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedTenders();
      await fetchTenders();
    } finally {
      setSeeding(false);
    }
  };

  const handleEvaluate = (tender) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('tip_selected_tender', JSON.stringify(tender));
    }
    router.push('/evaluation');
  };

  return (
    <Layout title="Tenders">
      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Tenders</h1>
          <p className="text-gray-400">{total} tenders found</p>
        </div>
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors disabled:opacity-60"
        >
          {seeding ? '⏳ Seeding...' : '🌱 Load Sample Data'}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 mb-6 space-y-3">
        {/* Search */}
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500">🔍</span>
          <input
            type="text"
            placeholder="Search tenders by title, organization..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Sector pills */}
        <div className="flex gap-2 flex-wrap">
          {SECTORS.map((s) => (
            <button
              key={s}
              onClick={() => { setSectorFilter(s); setPage(1); }}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
                sectorFilter === s
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex gap-2">
          {['All', 'Active', 'Upcoming', 'Closed'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${
                statusFilter === s
                  ? 'bg-gray-700 border-gray-500 text-white'
                  : 'bg-gray-900 border-gray-800 text-gray-500 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {selected ? (
        <div>
          <button
            onClick={() => setSelected(null)}
            className="mb-4 text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-2"
          >
            ← Back to list
          </button>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <TenderSummary tender={selected} />
            <div className="space-y-4">
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">🤖 AI Summary</h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {selected.description || 'This tender involves procurement of goods/services from qualified vendors. Review the full requirements and eligibility criteria before applying.'}
                </p>
                {selected.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {selected.tags.map((t, i) => (
                      <span key={i} className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={() => handleEvaluate(selected)}
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-xl shadow-blue-600/20 transition-colors"
              >
                ⚡ Evaluate My Eligibility
              </button>
            </div>
          </div>
        </div>
      ) : loading ? (
        <LoadingSkeleton />
      ) : tenders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📄</div>
          <div className="text-lg font-semibold text-gray-300 mb-2">No tenders found</div>
          <p className="text-gray-500 text-sm mb-6">Try adjusting your filters or load sample data.</p>
          <button onClick={handleSeed} className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold">
            🌱 Load Sample Tenders
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {tenders.map((tender) => (
              <TenderCard
                key={tender._id}
                tender={tender}
                onEvaluate={handleEvaluate}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 text-sm disabled:opacity-40 hover:bg-gray-700 transition-colors">← Prev</button>
              <span className="px-4 py-2 text-sm text-gray-400">Page {page} of {totalPages}</span>
              <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 text-sm disabled:opacity-40 hover:bg-gray-700 transition-colors">Next →</button>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 animate-pulse space-y-3">
          <div className="flex gap-2"><div className="h-5 w-16 bg-gray-700 rounded-full" /><div className="h-5 w-24 bg-gray-800 rounded-full" /></div>
          <div className="h-10 bg-gray-800 rounded-lg" />
          <div className="h-4 w-2/3 bg-gray-800 rounded" />
          <div className="grid grid-cols-2 gap-2"><div className="h-14 bg-gray-800 rounded-xl" /><div className="h-14 bg-gray-800 rounded-xl" /></div>
          <div className="flex gap-2"><div className="flex-1 h-9 bg-gray-800 rounded-xl" /><div className="flex-1 h-9 bg-gray-700 rounded-xl" /></div>
        </div>
      ))}
    </div>
  );
}
