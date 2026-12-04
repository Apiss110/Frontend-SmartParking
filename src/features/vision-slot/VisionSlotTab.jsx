import { useState } from 'react';
import { Camera, Car, AlertTriangle, CheckCircle2, CreditCard, XCircle } from 'lucide-react';
import { INITIAL_SLOTS, INITIAL_RFID_LOGS } from '../../mocks/parkingMockData';
import { useSystemAlert } from '../../context/SystemAlertContext';

const SLOT_STYLES = {
  KOSONG: {
    box: 'border-emerald-400 bg-emerald-500/15 text-emerald-300',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    label: 'KOSONG',
  },
  MOBIL: {
    box: 'border-rose-500 bg-rose-500/20 text-rose-200',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    label: 'MOBIL',
  },
  ANOMALI: {
    box: 'border-amber-400 bg-amber-500/25 text-amber-200 animate-pulse',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    label: 'ANOMALI OBJEK',
  },
};

export default function VisionSlotTab() {
  const { slots, setSlots, rfidLogs, 
    cameraFrameUrl, setSummary, 
    setNotifications } = useSystemAlert();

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
      {/* Bagian Atas: Live Camera Bounding Box & Status Petak */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Camera Feed + Bounding Box Overlay (2 Kolom) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <Camera className="w-5 h-5 text-blue-400" />
              <div>
                <h2 className="text-base font-bold text-white">
                  Live Feed Kamera ESP32-CAM + Klasifikasi CNN
                </h2>
                <p className="text-xs text-slate-400">
                  ROI Cropping 4 Petak • 3 Kelas (Kosong / Mobil / Anomali)
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              STREAM AKTIF (2 FPS)
            </span>
          </div>

          {/* Simulasi Visual Viewport Kamera Top-Down */}
          <div className="relative w-full h-72 sm:h-80 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden select-none">
            {/* Tekstur Aspal & Marka Jalan */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
            <div className="absolute bottom-3 left-4 right-4 border-t border-dashed border-slate-700 pt-1 flex justify-between text-[10px] text-slate-500 font-mono">
              <span>JALUR LINTAS KENDARAAN (IR GATE IN &rarr; OUT)</span>
              <span>CAM_01 • 640x480px</span>
            </div>

            {cameraFrameUrl && (
              <img
                src={cameraFrameUrl}
                alt="Live Parkir CNN"
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
            )}

            {/* Bounding Box Tiap Slot Parkir */}
            {slots.map((slot) => {
              const style = SLOT_STYLES[slot.status];
              return (
                <div
                  key={slot.id}
                  style={slot.box}
                  className={`absolute border-2 rounded-lg p-2 flex flex-col justify-between transition-all duration-300 ${style.box}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold bg-slate-950/80 px-1.5 py-0.5 rounded">
                      {slot.id}
                    </span>
                    <span className="text-[10px] font-mono bg-slate-950/80 px-1.5 py-0.5 rounded">
                      {slot.confidence}%
                    </span>
                  </div>

                  <div className="my-auto flex flex-col items-center text-center">
                    {slot.status === 'MOBIL' && <Car className="w-8 h-8 opacity-90" />}
                    {slot.status === 'ANOMALI' && <AlertTriangle className="w-8 h-8 opacity-90" />}
                    {slot.status === 'KOSONG' && (
                      <span className="text-[10px] uppercase tracking-wider opacity-70">
                        Kosong
                      </span>
                    )}
                  </div>

                  <div className="text-[10px] font-semibold truncate bg-slate-950/80 px-1.5 py-0.5 rounded text-center">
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
                Mobil (Terisi Valid)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-amber-500/40 border border-amber-400" />
                Anomali (Objek Asing)
              </span>
            </div>
            <span>Threshold Keyakinan CNN: &ge; 80%</span>
          </div>
        </div>

        {/* Kartu Detail & Simulasi Uji CNN per Slot (1 Kolom) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">Status & Uji Klasifikasi Slot</h2>
            <p className="text-xs text-slate-400">
              Ubah status petak di bawah untuk menguji deteksi mobil vs anomali.
            </p>
          </div>

          <div className="space-y-3">
            {slots.map((slot) => {
              const style = SLOT_STYLES[slot.status];
              return (
                <div
                  key={slot.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-bold text-white">{slot.label}</span>
                      <p className="text-xs text-slate-400">{slot.detectedLabel}</p>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border ${style.badge}`}>
                      {style.label}
                    </span>
                  </div>

                  {/* Tombol Simulasi Cepat */}
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <button
                      onClick={() => handleSimulateSlot(slot.id, 'KOSONG')}
                      className="text-[11px] py-1 rounded bg-slate-900 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 border border-slate-800 transition cursor-pointer"
                    >
                      Kosong
                    </button>
                    <button
                      onClick={() => handleSimulateSlot(slot.id, 'MOBIL')}
                      className="text-[11px] py-1 rounded bg-slate-900 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-800 transition cursor-pointer"
                    >
                      Mobil
                    </button>
                    <button
                      onClick={() => handleSimulateSlot(slot.id, 'ANOMALI')}
                      className="text-[11px] py-1 rounded bg-slate-900 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-slate-800 transition cursor-pointer"
                    >
                      Anomali
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bagian Bawah: Live Log Akses RFID & Gerbang IR */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Log Akses Kartu RFID & Sensor IR Gerbang
              </h2>
              <p className="text-xs text-slate-400">
                Pencatatan real-time kendaraan masuk (RFID + IR) dan keluar (IR Exit)
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">UID Kartu RFID</th>
                <th className="py-3 px-4">Pengendara / Plat</th>
                <th className="py-3 px-4">Arah</th>
                <th className="py-3 px-4">Status Akses</th>
                <th className="py-3 px-4">Keterangan Sistem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rfidLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">{log.time}</td>
                  <td className="py-3 px-4 font-mono text-xs text-blue-300">{log.uid}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-white text-xs">{log.owner}</p>
                    <p className="text-[11px] text-slate-400">{log.plate}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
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