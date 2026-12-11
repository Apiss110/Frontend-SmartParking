import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Radio } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import EmergencyBanner from '../components/layout/EmergencyBanner';
import DynamicTabs from '../components/layout/DynamicTabs';
import { FEATURES_CONFIG } from '../config/featuresConfig';

export default function DashboardContainer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTabId = searchParams.get('tab') || FEATURES_CONFIG[0].id;

  const activeFeature =
    FEATURES_CONFIG.find((f) => f.id === currentTabId) || FEATURES_CONFIG[0];
  const ActiveComponent = activeFeature.component;

  const handleSelectTab = (tabId) => {
    setSearchParams({ tab: tabId });
  };

  return (
    <div className="min-h-screen bg-asphalt-grid text-slate-100 flex flex-col">
      <Navbar />
      <EmergencyBanner />
      <DynamicTabs activeTab={activeFeature.id} onSelectTab={handleSelectTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* Breadcrumb & Header Sub-Dashboard Aktif */}
        <div className="bg-slate-900/80 backdrop-blur border border-slate-800 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-1.5">
              <Link
                to="/portal"
                className="hover:text-blue-400 inline-flex items-center gap-1 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                PORTAL UTAMA
              </Link>
              <span>/</span>
              <span className="text-blue-400 uppercase">{activeFeature.category}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {activeFeature.title}
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-mono px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>SOURCE: {activeFeature.nodeLabel}</span>
          </div>
        </div>

        {/* Render Komponen Sub-Dashboard Sesuai Tab Aktif */}
        <ActiveComponent />
      </main>
    </div>
  );
}