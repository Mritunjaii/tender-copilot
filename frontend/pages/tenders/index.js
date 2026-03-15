import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import PublicLayout from '../../components/PublicLayout';
import TenderSearchBar from '../../components/TenderSearchBar';
import TenderFilters from '../../components/TenderFilters';
import TenderDetails from '../../components/TenderDetails';
import { getPublicTenders, seedTenders } from '../../services/api';

const DEFAULT_FILTERS = { sector: 'All Sectors', state: 'All States', deadline: 'all' };

export default function PublicTendersPage() {
  const router = useRouter();
  const [tenders, setTenders]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [seeding, setSeeding]   = useState(false);
  const [search, setSearch]     = useState('');
  const [filters, setFilters]   = useState(DEFAULT_FILTERS);
  const [page, setPage]         = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]       = useState(0);

  const fetchTenders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page, limit: 12,
        ...(search && { search }),
        ...(filters.sector !== 'All Sectors' && { sector: filters.sector }),
        ...(filters.state  !== 'All States'  && { state: filters.state }),
      };
      const res = await getPublicTenders(params);
      let data  = res.data.data || [];

      // Client-side deadline filter
      if (filters.deadline !== 'all') {
        const cutoff = new Date(Date.now() + parseInt(filters.deadline) * 24 * 60 * 60 * 1000);
        data = data.filter((t) => !t.deadline || new Date(t.deadline) <= cutoff);
      }

      setTenders(data);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, filters, page]);

  useEffect(() => { fetchTenders(); }, [fetchTenders]);

  const handleSearch = (val) => { setSearch(val); setPage(1); };
  const handleFilterChange = (f) => { setFilters(f); setPage(1); };

  const handleSeed = async () => {
    setSeeding(true);
    try { await seedTenders(); await fetchTenders(); }
    catch (e) { console.error(e); }
    finally { setSeeding(false); }
  };

  return (
    <PublicLayout title="Browse Tenders">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-950 border-b border-gray-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Tender Explorer
          </h1>
          <p className="text-gray-400 mb-6">
            {total > 0 ? `${total} active tenders available` : 'Browse active government and private tenders'}
          </p>
          <TenderSearchBar onSearch={handleSearch} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <TenderFilters filters={filters} onChange={handleFilterChange} />
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="mt-4 w-full py-2.5 rounded-xl text-xs font-semibold bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:border-blue-500/40 transition-all disabled:opacity-60"
            >
              {seeding ? '⏳ Loading...' : '🌱 Load Sample Data'}
            </button>
          </aside>

          {/* Main content */}
          <div className="flex-1">
            {loading ? (
              <SkeletonGrid />
            ) : tenders.length === 0 ? (
              <EmptyState onSeed={handleSeed} />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {tenders.map((t) => (
                    <TenderDetails key={t._id} tender={t} basePath="/tenders" />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 text-sm disabled:opacity-40 hover:bg-gray-700 transition-colors"
                    >
                      ← Prev
                    </button>
                    <span className="px-4 py-2 text-sm text-gray-400">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      disabled={page === totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="px-4 py-2 rounded-xl bg-gray-800 text-gray-300 text-sm disabled:opacity-40 hover:bg-gray-700 transition-colors"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 animate-pulse space-y-3">
          <div className="flex gap-2"><div className="h-5 w-20 bg-gray-700 rounded-full" /></div>
          <div className="h-10 bg-gray-800 rounded-lg" />
          <div className="h-4 w-1/2 bg-gray-800 rounded" />
          <div className="grid grid-cols-2 gap-2"><div className="h-12 bg-gray-800 rounded-xl" /><div className="h-12 bg-gray-800 rounded-xl" /></div>
          <div className="h-9 bg-gray-700 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onSeed }) {
  return (
    <div className="text-center py-24">
      <div className="text-5xl mb-4">📄</div>
      <div className="text-lg font-semibold text-gray-300 mb-2">No tenders found</div>
      <p className="text-gray-500 text-sm mb-6">Adjust filters or load sample data to get started.</p>
      <button onClick={onSeed} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors">
        🌱 Load Sample Tenders
      </button>
    </div>
  );
}
