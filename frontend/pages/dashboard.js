import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import DashboardTabs from '../components/DashboardTabs';
import TenderDetails from '../components/TenderDetails';
import TenderSearchBar from '../components/TenderSearchBar';
import { useAuth } from '../context/AuthContext';
import { getRecommendedTenders, getAllTenders, seedTenders } from '../services/api';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();

  const [tab, setTab]               = useState('recommended');
  const [recommended, setRecommended] = useState([]);
  const [allTenders, setAllTenders]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [seeding, setSeeding]         = useState(false);
  const [search, setSearch]           = useState('');
  const [stats, setStats]             = useState({ total: 0, active: 0, evaluated: 0, avgScore: 0 });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, allRes] = await Promise.all([
        getRecommendedTenders(),
        getAllTenders({ status: 'Active', limit: 100 }),
      ]);
      const rec = recRes.data.data || [];
      const all = allRes.data.data || [];
      setRecommended(rec);
      setAllTenders(all);

      // Compute simple stats
      const eligible = rec.filter((t) => t.match_recommendation === 'Highly Eligible').length;
      const avgScore = rec.length ? Math.round(rec.reduce((s, t) => s + (t.match_score || 0), 0) / rec.length) : 0;
      setStats({ total: all.length, active: all.length, highlyEligible: eligible, avgScore });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchData();
  }, [isAuthenticated, fetchData]);

  const handleSeed = async () => {
    setSeeding(true);
    try { await seedTenders(); await fetchData(); }
    catch (e) { console.error(e); }
    finally { setSeeding(false); }
  };

  const handleSearch = (val) => setSearch(val);

  const filteredAll = search
    ? allTenders.filter((t) =>
        `${t.title} ${t.organization} ${t.sector}`.toLowerCase().includes(search.toLowerCase())
      )
    : allTenders;

  const filteredRec = search
    ? recommended.filter((t) =>
        `${t.title} ${t.organization} ${t.sector}`.toLowerCase().includes(search.toLowerCase())
      )
    : recommended;

  if (authLoading || !isAuthenticated) {
    return null; // avoid flash
  }

  return (
    <Layout title="Dashboard">
      {/* Page header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Dashboard</h1>
          <p className="text-gray-400">
            Welcome back, <span className="text-white font-medium">{user?.company_name}</span> 👋
            {user?.gst_verified && <span className="ml-2 text-xs text-emerald-400">✅ GST Verified</span>}
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleSeed} disabled={seeding} className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-semibold transition-colors disabled:opacity-60">
            {seeding ? '⏳...' : '🌱 Seed'}
          </button>
          <a href="/profile" className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors">
            ✏️ Edit Profile
          </a>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Tenders',    value: stats.total,          icon: '📄', color: 'text-blue-400'    },
          { label: 'Active Tenders',   value: stats.active,         icon: '✅', color: 'text-emerald-400' },
          { label: 'Highly Eligible',  value: stats.highlyEligible ?? 0, icon: '🏆', color: 'text-yellow-400' },
          { label: 'Avg Match Score',  value: `${stats.avgScore}/100`, icon: '⚡', color: 'text-indigo-400' },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="mb-5">
        <TenderSearchBar onSearch={handleSearch} placeholder="Search tenders by title, organization, or sector…" />
      </div>

      {/* Tabs */}
      <DashboardTabs activeTab={tab} onTabChange={setTab} />

      {/* Tab content */}
      {loading ? (
        <SkeletonGrid />
      ) : tab === 'recommended' ? (
        filteredRec.length === 0 ? (
          <EmptyState message="No recommended tenders found. Make sure your profile has sectors and experience filled in." />
        ) : (
          <>
            <div className="text-xs text-gray-500 mb-4">
              Showing {filteredRec.length} tenders ranked by match score for {user?.company_name}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredRec.map((t) => (
                <TenderDetails key={t._id} tender={t} basePath="/dashboard/tenders" showScore />
              ))}
            </div>
          </>
        )
      ) : (
        filteredAll.length === 0 ? (
          <EmptyState message="No tenders found." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAll.map((t) => (
              <TenderDetails key={t._id} tender={t} basePath="/dashboard/tenders" />
            ))}
          </div>
        )
      )}
    </Layout>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 animate-pulse space-y-3">
          <div className="h-4 bg-gray-700 rounded w-1/3" />
          <div className="h-10 bg-gray-800 rounded-lg" />
          <div className="grid grid-cols-2 gap-2"><div className="h-12 bg-gray-800 rounded-xl" /><div className="h-12 bg-gray-800 rounded-xl" /></div>
          <div className="h-9 bg-gray-700 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="text-center py-20 text-gray-500">
      <div className="text-4xl mb-3">📄</div>
      <p className="text-sm">{message}</p>
    </div>
  );
}
