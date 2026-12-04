import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <EmergencyBanner />
      <DynamicTabs activeTab={activeFeature.id} onSelectTab={handleSelectTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* Breadcrumb & Header Sub-Dashboard Aktif */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Link to="/portal" className="hover:text-blue-400 inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                Portal Utama
              </Link>
              <span>/</span>
              <span className="text-slate-300">{activeFeature.category}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {activeFeature.title}
            </h1>
          </div>

          <span className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Sumber Data: {activeFeature.nodeLabel}
          </span>
        </div>

        {/* Render Komponen Sub-Dashboard Sesuai Tab Aktif */}
        <ActiveComponent />
      </main>
    </div>
  );
}