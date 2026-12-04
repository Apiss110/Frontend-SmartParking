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
  Radio,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import EmergencyBanner from '../components/layout/EmergencyBanner';
import { useSystemAlert } from '../context/SystemAlertContext';
import { FEATURES_CONFIG } from '../config/featuresConfig';

const COLOR_STYLES = {
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/25 group-hover:border-blue-400/60',
  rose: 'bg-rose-500/10 text-rose-400 border-rose-500/25 group-hover:border-rose-400/60',
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25 group-hover:border-emerald-400/60',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/25 group-hover:border-amber-400/60',
};

const SLOT_PILL_COLOR = {
  KOSONG: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  MOBIL: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  ANOMALI: 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse',
};

export default function PortalPage() {
  const {
    mqttStatus,
    nodes,
    slots,
    summary,
    availableSlots,
    notifications,
    fireEmergency,
    setFireEmergency,
    gateFault,
    setGateFault,
  } = useSystemAlert();

  const isSystemNormal = !fireEmergency && !gateFault && nodes.every((n) => n.online);
  const isParkingFull = availableSlots === 0;

  // Pratinjau data langsung di dalam tiap kartu menu portal
  const renderCardMicroPreview = (featureId) => {
    if (featureId === 'vision') {
      return (
        <div className="flex items-center gap-1.5 mt-4">
          {slots.map((s) => (
            <span
              key={s.id}
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                SLOT_PILL_COLOR[s.status] || SLOT_PILL_COLOR.KOSONG
              }`}
            >
              {s.id}: {s.status === 'KOSONG' ? 'FREE' : s.status === 'MOBIL' ? 'CAR' : 'WARN'}
            </span>
          ))}
        </div>
      );
    }

    if (featureId === 'safety') {
      return (
        <div className="flex flex-wrap items-center gap-2 mt-4 text-[11px] font-mono">
          <span className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
            SUHU: <strong className="text-white">{summary.temperature}°C</strong>
          </span>
          <span
            className={`px-2.5 py-0.5 rounded border ${
              gateFault
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            }`}
          >
            GATE: {gateFault || 'NORMAL'}
          </span>
        </div>
      );
    }

    if (featureId === 'analytics') {
      const occupancyPct = Math.round(
        ((summary.totalSlots - availableSlots) / summary.totalSlots) * 100
      );
      return (
        <div className="flex items-center gap-2 mt-4 text-[11px] font-mono">
          <span className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-blue-300">
            OKUPANSI SAAT INI: <strong>{occupancyPct}%</strong>
          </span>
          <span className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
            FILTER: 1D – 30D
          </span>
        </div>
      );
    }

    if (featureId === 'control') {
      return (
        <div className="flex items-center gap-2 mt-4 text-[11px] font-mono">
          <span className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
            IN: <strong className="text-white">{summary.entryGateStatus}</strong>
          </span>
          <span className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-amber-300">
            MQTT: {mqttStatus}
          </span>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-asphalt-grid text-slate-100 flex flex-col">
      <Navbar />
      <EmergencyBanner />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* 1. Hero Banner + Digital LED Parking Guidance Signboard */}
        <section className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-3xl p-6 sm:p-7 flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/25">
                PORTAL UTAMA • KELOMPOK 6
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                  isSystemNormal
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                }`}
              >
                {isSystemNormal ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                )}
                {isSystemNormal ? 'SISTEM NORMAL' : 'PERLU TINDAKAN'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Smart Parking Command Center
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Pusat pemantauan okupansi slot parkir berbasis Computer Vision CNN, kontrol akses
              gerbang RFID, dan proteksi keselamatan terdistribusi multi-node ESP32.
            </p>
          </div>

          {/* Digital LED Parking Signboard */}
          <div
            className={`shrink-0 rounded-2xl border-2 p-5 sm:min-w-[290px] bg-slate-950 transition-all ${
              isParkingFull
                ? 'border-rose-500/60 led-glow-rose'
                : 'border-emerald-500/50 led-glow-emerald'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-slate-400 mb-2">
              <span>LED PARKING DISPLAY</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <Radio className="w-3 h-3 animate-pulse" /> LIVE
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p
                  className={`text-xs font-mono font-bold tracking-wider uppercase ${
                    isParkingFull ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {isParkingFull ? 'PARKIR PENUH' : 'SLOT TERSEDIA'}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Terisi: {summary.occupiedCars} • Anomali: {summary.anomalySlots}
                </p>
              </div>

              <div className="font-mono text-right">
                <span
                  className={`text-4xl font-extrabold tracking-tighter ${
                    isParkingFull ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  0{availableSlots}
                </span>
                <span className="text-lg font-bold text-slate-600">
                  /0{summary.totalSlots}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Topologi & Status Koneksi Node ESP32 */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              Topologi & Status Node Mikrokontroler (MQTT + ESP-NOW)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {nodes.map((node) => (
              <div
                key={node.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex items-center justify-between transition"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
                      node.online
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    }`}
                  >
                    {node.online ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{node.name}</p>
                    <p className="text-xs font-mono text-slate-400 mt-0.5">
                      {node.board} • {node.lastSeen}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg border ${
                    node.online
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  }`}
                >
                  {node.online ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Ringkasan Telemetri & Feed Notifikasi */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              Telemetri Sensor Utama
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Kendaraan Terparkir</span>
                  <Car className="w-4 h-4 text-blue-400" />
                </div>
                <p className="text-2xl font-mono font-bold text-white">
                  {summary.occupiedCars}{' '}
                  <span className="text-xs font-normal text-slate-500">unit</span>
                </p>
                <p className="text-[11px] text-amber-400 mt-1">
                  Anomali CNN: {summary.anomalySlots}
                </p>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Suhu & Asap</span>
                  <Thermometer className="w-4 h-4 text-rose-400" />
                </div>
                <p className="text-2xl font-mono font-bold text-white">{summary.temperature}°C</p>
                <p className="text-[11px] text-slate-400 mt-1 font-mono">
                  RH {summary.humidity}% • {summary.smokePpm} ppm
                </p>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Daya Pos Parkir</span>
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-2xl font-mono font-bold text-white">{summary.powerWatt} W</p>
                <p className="text-[11px] text-slate-400 mt-1 font-mono">
                  {summary.voltage} V • PZEM
                </p>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs">Posisi Gerbang</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="text-sm font-mono font-bold text-white mt-1.5">
                  IN: {fireEmergency ? 'TERBUKA' : summary.entryGateStatus}
                </p>
                <p className="text-[11px] font-mono text-slate-400 mt-1">
                  OUT: {fireEmergency ? 'TERBUKA' : summary.exitGateStatus}
                </p>
              </div>
            </div>
          </div>

          {/* Panel Peringatan & Log Aktivitas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Bell className="w-3.5 h-3.5 text-amber-400" />
                Log Peringatan Sistem
              </h2>
              <span className="text-[11px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
                {notifications.length}
              </span>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 max-h-44 overflow-y-auto">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className="border-b border-slate-800/80 last:border-none pb-2.5 last:pb-0"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-300">{item.title}</span>
                    <span className="font-mono text-slate-500 text-[10px]">{item.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{item.message}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Navigasi Portal Menuju Sub-Dashboard (Dengan Live Micro-Preview) */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-white">Modul Sub-Dashboard Operasional</h2>
            <p className="text-xs text-slate-400">
              Pilih modul di bawah untuk masuk ke tampilan detail monitoring, analitik historis, atau kendali perangkat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FEATURES_CONFIG.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Link
                  key={feature.id}
                  to={`/dashboard?tab=${feature.id}`}
                  className="group bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-blue-500/40 rounded-2xl p-6 transition-all flex flex-col justify-between shadow-lg"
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
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                        {feature.nodeLabel}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                      {feature.description}
                    </p>

                    {/* Micro-Preview Data Real-Time */}
                    {renderCardMicroPreview(feature.id)}
                  </div>

                  <div className="mt-6 pt-4 border-t border-dashed border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-400">
                    <span>Masuk ke Tab {feature.shortTitle}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Panel Simulasi Cepat */}
        <section className="bg-slate-900/60 border border-dashed border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            <strong className="text-slate-200">Panel Uji Simulasi UI:</strong> Uji respons LED Signboard, Banner Darurat, dan Toast Notifikasi.
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFireEmergency((prev) => !prev)}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer transition"
            >
              {fireEmergency ? 'Matikan Simulasi Kebakaran' : 'Simulasi Kebakaran'}
            </button>
            <button
              onClick={() => setGateFault((prev) => (prev ? null : 'STUCK'))}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer transition"
            >
              {gateFault ? 'Reset Simulasi Gate' : 'Simulasi Gate Macet'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}