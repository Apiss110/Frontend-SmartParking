import {
  Camera,
  Car,
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  XCircle,
  ScanLine,
} from 'lucide-react';
import { useSystemAlert } from '../../context/SystemAlertContext';

const SLOT_STYLES = {
  KOSONG: {
    box: 'border-emerald-400 bg-emerald-500/15 text-emerald-300 shadow-[inset_0_0_15px_rgba(16,185,129,0.2)]',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    label: 'KOSONG',
  },
  MOBIL: {
    box: 'border-rose-500 bg-rose-500/20 text-rose-200 shadow-[inset_0_0_15px_rgba(244,63,94,0.25)]',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    label: 'MOBIL',
  },
  ANOMALI: {
    box: 'border-amber-400 bg-amber-500/25 text-amber-200 animate-pulse shadow-[inset_0_0_18px_rgba(245,158,11,0.35)]',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    label: 'ANOMALI OBJEK',
  },
};

export default function VisionSlotTab() {
  const {
    slots,
    setSlots,
    rfidLogs,
    cameraFrameUrl,
    setSummary,
    setNotifications,
  } = useSystemAlert();

  const latestRfid = rfidLogs?.[0] || null;

  // Simulasi perubahan hasil klasifikasi CNN per petak parkir
  const handleSimulateSlot = (slotId, newStatus) => {
    const updatedSlots = slots.map((slot) => {
      if (slot.id !== slotId) return slot;
      return {
        ...slot,
        status: newStatus,
        confidence: newStatus === 'ANOMALI' ? 83.5 : newStatus === 'MOBIL' ? 96.1 : 98.0,
        detectedLabel:
          newStatus === 'ANOMALI'
            ? 'Objek Non-Kendaraan!'
            : newStatus === 'MOBIL'
            ? 'Mobil Terdeteksi'
            : 'Petak Kosong',
        updatedAt: 'Baru saja',
      };
    });

    setSlots(updatedSlots);

    const occupiedCars = updatedSlots.filter((s) => s.status === 'MOBIL').length;
    const anomalySlots = updatedSlots.filter((s) => s.status === 'ANOMALI').length;

    setSummary((prev) => ({
      ...prev,
      occupiedCars,
      anomalySlots,
    }));

    if (newStatus === 'ANOMALI') {
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: 'warning',
          title: `Anomali CNN di ${slotId}`,
          message: `Terdeteksi objek asing selain mobil pada ${slotId} (Confidence 83.5%).`,
          time: 'Baru saja',
        },
        ...prev,
      ]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bagian Atas: Live CCTV HUD & Kartu Last Scanned RFID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Camera Feed + CCTV Viewfinder HUD (8 Kolom) */}
        <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Live CCTV Vision — Klasifikasi CNN 3 Kelas
                </h2>
                <p className="text-xs font-mono text-slate-400">
                  ROI CROPPING • KOSONG / MOBIL / ANOMALI NON-KENDARAAN
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 text-xs font-mono font-bold px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              REC • LIVE STREAM
            </span>
          </div>

          {/* Viewport Kamera Top-Down dengan Viewfinder Corners */}
          <div className="relative w-full h-72 sm:h-80 bg-[#050810] rounded-2xl border border-slate-800 overflow-hidden select-none">
            {/* Tekstur Aspal */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

            {/* Live Stream Image dari Backend CNN jika tersedia */}
            {cameraFrameUrl && (
              <img
                src={cameraFrameUrl}
                alt="Live Parkir CNN"
                className="absolute inset-0 w-full h-full object-cover opacity-85"
              />
            )}

            {/* Sudut Siku Viewfinder CCTV (HUD) */}
            <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-cyan-400/70 pointer-events-none z-20" />
            <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-cyan-400/70 pointer-events-none z-20" />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-cyan-400/70 pointer-events-none z-20" />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-cyan-400/70 pointer-events-none z-20" />

            {/* Marka Jalan Bawah */}
            <div className="absolute bottom-3 left-6 right-6 border-t border-dashed border-slate-700/80 pt-1.5 flex justify-between text-[10px] text-cyan-400/80 font-mono z-20">
              <span>LANE_01 // IR GATE IN &rarr; EXIT</span>
              <span>ESP32-CAM • OV2640 • 640x480</span>
            </div>

            {/* Bounding Box Tiap Slot Parkir */}
            {slots.map((slot) => {
              const style = SLOT_STYLES[slot.status] || SLOT_STYLES.KOSONG;
              return (
                <div
                  key={slot.id}
                  style={slot.box}
                  className={`absolute border-2 rounded-xl p-2 flex flex-col justify-between transition-all duration-300 z-10 backdrop-blur-[1px] ${style.box}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-mono font-extrabold bg-slate-950/90 px-1.5 py-0.5 rounded">
                      {slot.id}
                    </span>
                    <span className="text-[10px] font-mono bg-slate-950/90 px-1.5 py-0.5 rounded">
                      {slot.confidence}%
                    </span>
                  </div>

                  <div className="my-auto flex flex-col items-center text-center">
                    {slot.status === 'MOBIL' && <Car className="w-8 h-8 opacity-95" />}
                    {slot.status === 'ANOMALI' && <AlertTriangle className="w-8 h-8 opacity-95" />}
                    {slot.status === 'KOSONG' && (
                      <span className="text-[10px] font-mono uppercase tracking-widest opacity-75">
                        [ KOSONG ]
                      </span>
                    )}
                  </div>

                  <div className="text-[10px] font-mono font-bold truncate bg-slate-950/90 px-1.5 py-0.5 rounded text-center">
                    {style.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legenda Warna Bounding Box */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-emerald-500/40 border border-emerald-400" />
                Kosong (Tersedia)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-rose-500/40 border border-rose-500" />
                Mobil (Valid)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-amber-500/40 border border-amber-400" />
                Anomali (Benda Asing)
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-400">MIN_CONFIDENCE: 80.0%</span>
          </div>
        </div>

        {/* Kolom Kanan: Kartu Akses RFID Terakhir + Kontrol Uji Slot (4 Kolom) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Digital RFID Pass Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <ScanLine className="w-4 h-4 text-cyan-400" />
                Last Scanned RFID Pass
              </span>
              {latestRfid && (
                <span className="text-[11px] font-mono text-slate-500">{latestRfid.time}</span>
              )}
            </div>

            {latestRfid ? (
              <div
                className={`rounded-2xl border p-4 relative overflow-hidden transition-all ${
                  latestRfid.status === 'GRANTED'
                    ? 'bg-gradient-to-br from-emerald-950/60 via-slate-950 to-slate-950 border-emerald-500/40'
                    : 'bg-gradient-to-br from-rose-950/60 via-slate-950 to-slate-950 border-rose-500/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-mono uppercase text-slate-400">CARD UID</p>
                    <p className="text-base font-mono font-extrabold text-cyan-300 tracking-wider">
                      {latestRfid.uid}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-mono font-extrabold px-2.5 py-1 rounded-lg border ${
                      latestRfid.status === 'GRANTED'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    {latestRfid.status === 'GRANTED' ? 'DIIZINKAN' : 'DITOLAK'}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-end justify-between">
                  <div>
                    <p className="text-sm font-bold text-white">{latestRfid.owner}</p>
                    <p className="text-xs font-mono text-slate-400 mt-0.5">
                      PLAT: {latestRfid.plate} • {latestRfid.direction}
                    </p>
                  </div>
                  <CreditCard className="w-6 h-6 text-slate-600" />
                </div>
              </div>
            ) : (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-500">
                Belum ada aktivitas tap kartu RFID.
              </div>
            )}
          </div>

          {/* Uji Cepat Klasifikasi Slot */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-white">Simulasi Status Petak CNN</h3>
              <p className="text-[11px] text-slate-400">
                Uji perubahan visual petak sebelum kamera ESP32-CAM terhubung.
              </p>
            </div>

            <div className="space-y-2.5">
              {slots.map((slot) => {
                const style = SLOT_STYLES[slot.status] || SLOT_STYLES.KOSONG;
                return (
                  <div
                    key={slot.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-white">{slot.id}</span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${style.badge}`}>
                          {style.label}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => handleSimulateSlot(slot.id, 'KOSONG')}
                        className="text-[10px] font-mono px-2 py-1 rounded bg-slate-900 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 border border-slate-800 cursor-pointer"
                      >
                        Free
                      </button>
                      <button
                        onClick={() => handleSimulateSlot(slot.id, 'MOBIL')}
                        className="text-[10px] font-mono px-2 py-1 rounded bg-slate-900 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-800 cursor-pointer"
                      >
                        Car
                      </button>
                      <button
                        onClick={() => handleSimulateSlot(slot.id, 'ANOMALI')}
                        className="text-[10px] font-mono px-2 py-1 rounded bg-slate-900 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-slate-800 cursor-pointer"
                      >
                        Warn
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bagian Bawah: Tabel Riwayat Log Akses RFID & Gerbang IR */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Riwayat Akses Gerbang (RFID & Sensor IR)
              </h2>
              <p className="text-xs text-slate-400">
                Log keluar-masuk kendaraan yang tervalidasi oleh Node 1
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">UID Kartu</th>
                <th className="py-3 px-4">Pengendara / Plat</th>
                <th className="py-3 px-4">Arah</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rfidLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">{log.time}</td>
                  <td className="py-3 px-4 font-mono text-xs font-bold text-cyan-300">
                    {log.uid}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-white text-xs">{log.owner}</p>
                    <p className="text-[11px] font-mono text-slate-400">{log.plate}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded ${
                        log.direction === 'MASUK'
                          ? 'bg-blue-500/15 text-blue-300'
                          : 'bg-purple-500/15 text-purple-300'
                      }`}
                    >
                      {log.direction}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {log.status === 'GRANTED' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        DIIZINKAN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400">
                        <XCircle className="w-4 h-4" />
                        DITOLAK
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-400">{log.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}