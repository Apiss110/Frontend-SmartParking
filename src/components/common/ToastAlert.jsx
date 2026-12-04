import { useEffect, useRef, useState } from 'react';
import { BellRing, AlertTriangle, ShieldAlert, Info, X } from 'lucide-react';
import { useSystemAlert } from '../../context/SystemAlertContext';

export default function ToastAlert() {
  const { notifications } = useSystemAlert();
  const [activeToast, setActiveToast] = useState(null);
  const lastSeenIdRef = useRef(notifications[0]?.id || null);

  useEffect(() => {
    const latest = notifications[0];
    if (!latest || latest.id === lastSeenIdRef.current) return;

    lastSeenIdRef.current = latest.id;
    setActiveToast(latest);

    const timer = setTimeout(() => {
      setActiveToast(null);
    }, 4500);

    return () => clearTimeout(timer);
  }, [notifications]);

  if (!activeToast) return null;

  const isDanger = activeToast.type === 'danger';
  const isWarning = activeToast.type === 'warning';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full animate-[fadeIn_0.25s_ease-out]">
      <div
        className={`rounded-2xl border p-4 shadow-2xl backdrop-blur-md flex items-start gap-3 ${
          isDanger
            ? 'bg-rose-950/90 border-rose-500/50 text-rose-100'
            : isWarning
            ? 'bg-amber-950/90 border-amber-500/50 text-amber-100'
            : 'bg-slate-900/95 border-blue-500/40 text-slate-100'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isDanger
              ? 'bg-rose-500/20 text-rose-400'
              : isWarning
              ? 'bg-amber-500/20 text-amber-400'
              : 'bg-blue-500/20 text-blue-400'
          }`}
        >
          {isDanger ? (
            <ShieldAlert className="w-5 h-5" />
          ) : isWarning ? (
            <AlertTriangle className="w-5 h-5" />
          ) : (
            <Info className="w-5 h-5" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider opacity-75">
            <BellRing className="w-3 h-3" />
            <span>Notifikasi Real-Time • {activeToast.time}</span>
          </div>
          <p className="text-sm font-bold mt-0.5 truncate">{activeToast.title}</p>
          <p className="text-xs opacity-85 mt-0.5 leading-relaxed">{activeToast.message}</p>
        </div>

        <button
          onClick={() => setActiveToast(null)}
          className="text-slate-400 hover:text-white p-1 rounded-lg transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}