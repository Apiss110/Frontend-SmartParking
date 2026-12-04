import { Flame, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSystemAlert } from '../../context/SystemAlertContext';

export default function EmergencyBanner() {
  const { fireEmergency, gateFault } = useSystemAlert();

  if (!fireEmergency && !gateFault) return null;

  return (
    <div className="bg-slate-950 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 space-y-2">
        {fireEmergency && (
          <div className="bg-rose-600 text-white px-4 py-3 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-rose-600/20 animate-pulse">
            <div className="flex items-center gap-3">
              <Flame className="w-6 h-6 shrink-0" />
              <div className="text-sm">
                <p className="font-bold uppercase tracking-wide">
                  DARURAT KEBAKARAN TERDETEKSI — PROTOKOL EVAKUASI AKTIF
                </p>
                <p className="text-rose-100 text-xs">
                  Seluruh palang pintu otomatis dibuka penuh (90°) dan sirine peringatan diaktifkan.
                </p>
              </div>
            </div>
            <Link
              to="/dashboard?tab=control"
              className="text-xs font-semibold bg-white text-rose-700 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition"
            >
              Kelola di Controlling
            </Link>
          </div>
        )}

        {gateFault && (
          <div className="bg-amber-500/15 border border-amber-500/40 text-amber-200 px-4 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                <strong>Peringatan Gate ({gateFault}):</strong>{' '}
                {gateFault === 'STUCK'
                  ? 'Palang pintu gagal mencapai limit switch (terindikasi macet/terhalang).'
                  : 'Terdeteksi benturan fisik keras pada tiang palang gerbang.'}
              </span>
            </div>
            <Link
              to="/dashboard?tab=safety"
              className="text-xs font-semibold bg-amber-500 text-slate-950 px-3 py-1.5 rounded-lg hover:bg-amber-400 transition"
            >
              Cek Diagnostik
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}