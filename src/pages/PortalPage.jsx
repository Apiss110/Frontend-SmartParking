import { Link } from 'react-router-dom';
import {
  Wifi,
  WifiOff,
  Bell,
  ArrowRight,
  Car,
  Thermometer,
  Zap,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import EmergencyBanner from '../components/layout/EmergencyBanner';
import { useSystemAlert } from '../context/SystemAlertContext';
import { FEATURES_CONFIG } from '../config/featuresConfig';

const COLOR_STYLES = {
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20 group-hover:border-blue-500/50',
  rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20 group-hover:border-rose-500/50',
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 group-hover:border-emerald-500/50',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20 group-hover:border-amber-500/50',
};

export default function PortalPage() {
  const {
    nodes,
    summary,
    availableSlots,
    notifications,
    fireEmergency,
    setFireEmergency,
    gateFault,
    setGateFault,
  } = useSystemAlert();

  const isSystemNormal = !fireEmergency && !gateFault && nodes.every((n) => n.online);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <EmergencyBanner />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* 1. Identitas & Ringkasan Kondisi Sistem */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-3">
              Portal Terintegrasi Smart Parking IoT
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Dashboard Pusat Operasional Parkir
            </h1>
            <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
              Sistem manajemen akses gerbang RFID, deteksi slot parkir berbasis kamera CNN,
              mitigasi darurat kebakaran, dan pemantauan kesehatan perangkat keras terdistribusi.
            </p>
          </div>

          <div
            className={`px-5 py-4 rounded-2xl border flex items-center gap-3.5 shrink-0 ${
              isSystemNormal
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {isSystemNormal ? (
              <ShieldCheck className="w-8 h-8 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-8 h-8 text-rose-400" />
            )}
            <div>
              <p className="text-xs uppercase tracking-wider opacity-80">Kondisi Sistem</p>
              <p className="text-lg font-bold">
                {isSystemNormal ? 'OPERASIONAL NORMAL' : 'PERLU PERHATIAN'}
              </p>
            </div>
          </div>
        </section>

        {/* 2. Status Koneksi Perangkat / Node ESP32 */}
        <section>
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-3">
            Status Koneksi Node Mikrokontroler
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nodes.map((node) => (
              <div
                key={node.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      node.online
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-rose-500/10 text-rose-400'
                    }`}
                  >
                    {node.online ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{node.name}</p>
                    <p className="text-xs text-slate-400">
                      {node.board} • Update: {node.lastSeen}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    node.online
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {node.online ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Ringkasan Parameter Monitoring & Indikator Notifikasi */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Ringkasan Parameter (2 Kolom) */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Ringkasan Parameter Monitoring
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Slot Tersedia</span>
                  <Car className="w-4 h-4 text-blue-400" />
                </div>
                <p className="text-2xl font-bold text-white">
                  {availableSlots}{' '}
                  <span className="text-sm font-normal text-slate-500">
                    / {summary.totalSlots}
                  </span>
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Anomali CNN: {summary.anomalySlots} slot
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Suhu & Asap</span>
                  <Thermometer className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-2xl font-bold text-white">{summary.temperature}°C</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  RH {summary.humidity}% • Asap {summary.smokePpm} ppm
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Daya Listrik</span>
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl font-bold text-white">{summary.powerWatt} W</p>
                <p className="text-[11px] text-slate-400 mt-1">Sensor PZEM Aktif</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Status Gerbang</span>
                  <ShieldCheck className="w-4 h-4 text-purple-400" />
                </div>
                <p className="text-base font-bold text-white mt-1">
                  In: {fireEmergency ? 'TERBUKA' : summary.entryGateStatus}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Gate: {gateFault ? `RUSAK (${gateFault})` : 'NORMAL'}
                </p>
              </div>
            </div>
          </div>

          {/* Indikator Peringatan / Notifikasi (1 Kolom) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                Peringatan & Aktivitas
              </h2>
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
                {notifications.length}
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 max-h-48 overflow-y-auto">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className="border-b border-slate-800/80 last:border-none pb-2.5 last:pb-0"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-300">{item.title}</span>
                    <span className="text-slate-500 text-[11px]">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{item.message}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Navigasi Portal Menuju Sub-Dashboard (Dinamis dari featuresConfig.js) */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white">Modul Sub-Dashboard Sistem</h2>
              <p className="text-xs text-slate-400">
                Pilih modul untuk melakukan monitoring detail, pengolahan data historis, atau controlling perangkat.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES_CONFIG.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Link
                  key={feature.id}
                  to={`/dashboard?tab=${feature.id}`}
                  className="group bg-slate-900 hover:bg-slate-900/70 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div
                        className={`w-12 h-12 rounded-xl border flex items-center justify-center transition ${
                          COLOR_STYLES[feature.accentColor] || COLOR_STYLES.blue
                        }`}
                      >
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-slate-950 border border-slate-800 text-slate-400">
                        {feature.nodeLabel}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-blue-400">
                    <span>Buka Modul {feature.category}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Panel Simulasi Sementara untuk Menguji Banner Darurat saat Demo */}
        <section className="bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            <strong>Mode Uji Tampilan Darurat:</strong> Gunakan tombol ini untuk mengecek respons banner peringatan sebelum ESP32 terhubung.
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFireEmergency((prev) => !prev)}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
            >
              {fireEmergency ? 'Matikan Simulasi Kebakaran' : 'Simulasi Kebakaran'}
            </button>
            <button
              onClick={() => setGateFault((prev) => (prev ? null : 'STUCK'))}
              className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer"
            >
              {gateFault ? 'Reset Simulasi Gate' : 'Simulasi Gate Macet'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}