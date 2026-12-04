import { Link, useLocation } from 'react-router-dom';
import { CarFront, LayoutGrid, LogOut, UserCheck, Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSystemAlert } from '../../context/SystemAlertContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { mqttStatus } = useSystemAlert();
  const location = useLocation();
  const isPortal = location.pathname === '/portal';

  const isConnected = mqttStatus === 'CONNECTED';

  return (
    <header className="bg-slate-900/90 backdrop-blur border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/portal" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center group-hover:bg-blue-600/30 transition">
              <CarFront className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight block leading-none">
                SmartPark IoT
              </span>
              <span className="text-[11px] text-slate-400">
                Multi-Node & Vision Control
              </span>
            </div>
          </Link>

          {!isPortal && (
            <Link
              to="/portal"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-blue-400" />
              Portal Utama
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Indikator Koneksi Broker MQTT */}
          <div
            className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl border ${
              isConnected
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${isConnected ? 'animate-pulse' : ''}`} />
            <span>MQTT: {isConnected ? 'TERHUBUNG' : mqttStatus}</span>
          </div>

          <div className="hidden md:flex items-center gap-2 bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-xl">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <div className="text-xs">
              <p className="text-slate-200 font-medium leading-none">{user?.name}</p>
              <p className="text-slate-500 text-[10px] mt-0.5">{user?.role}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 px-3 py-2 rounded-xl transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}