import {
  ShieldAlert,
  Wrench,
  Flame,
  Thermometer,
  Wind,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { useSystemAlert } from '../../context/SystemAlertContext';

export default function GateSafetyTab() {
  const {
    summary,
    setSummary,
    fireEmergency,
    setFireEmergency,
    gateFault,
    setGateFault,
    setNotifications,
  } = useSystemAlert();

  // Hitung sudut visual lengan palang berdasarkan status sistem
  const isGateOpen =
    fireEmergency || String(summary.entryGateStatus).toUpperCase().includes('TERBUKA');
  const gateAngleDeg = gateFault === 'STUCK' ? -32 : isGateOpen ? -82 : 0;

  // Persentase progress bar terhadap ambang bahaya (Suhu max 60°C, Asap max 500 ppm)
  const tempPercent = Math.min(100, Math.round((summary.temperature / 60) * 100));
  const smokePercent = Math.min(100, Math.round((summary.smokePpm / 500) * 100));

  const triggerGateTest = (faultType) => {
    setGateFault(faultType);
    if (faultType) {
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: 'danger',
          title: `Kerusakan Gate (${faultType})`,
          message:
            faultType === 'STUCK'
              ? 'Limit switch tidak merespons dalam 3 detik. Sinyal PWM servo diputus.'
              : 'Sensor getar mendeteksi benturan keras pada tiang palang.',
          time: 'Baru saja',
        },
        ...prev,
      ]);
    }
  };

  const triggerFireTest = (active) => {
    setFireEmergency(active);
    setSummary((prev) => ({
      ...prev,
      temperature: active ? 56.8 : 29.4,
      smokePpm: active ? 415 : 42,
      entryGateStatus: active ? 'TERBUKA (EVAKUASI)' : 'TERTUTUP',
      exitGateStatus: active ? 'TERBUKA (EVAKUASI)' : 'TERTUTUP',
    }));
  };

  return (
    <div className="space-y-6">
      {/* 1. Diagnostik Kesehatan Gate + Diagram Mekanik Palang */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Diagnostik Mekanik & Kesehatan Gate (Node 1)
              </h2>
              <p className="text-xs text-slate-400">
                Visualisasi sudut servo MG90S, feedback Limit Switch, dan Sensor Getar
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => triggerGateTest('IMPACT')}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer transition"
            >
              Simulasi Benturan
            </button>
            <button
              onClick={() => triggerGateTest('STUCK')}
              className="text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer transition"
            >
              Simulasi Palang Macet
            </button>
            {gateFault && (
              <button
                onClick={() => triggerGateTest(null)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer transition"
              >
                Reset Normal
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Ilustrasi Visual Lengan Palang (5 Kolom) */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-5 h-48 relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>SERVO_GATE_01</span>
              <span className="text-cyan-400">SUDUT: {Math.abs(gateAngleDeg)}°</span>
            </div>

            {/* Area Mekanik Tiang & Lengan Palang */}
            <div className="relative h-28 w-full flex items-end pl-6 pb-2">
              {/* Tiang Box Servo */}
              <div className="w-10 h-20 bg-slate-800 border-2 border-slate-600 rounded-t-lg relative z-10 flex flex-col items-center justify-start pt-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    gateFault
                      ? 'bg-rose-500 animate-ping'
                      : isGateOpen
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                  }`}
                />
              </div>

              {/* Lengan Palang Merah-Putih Berotasi */}
              <div
                style={{ transform: `rotate(${gateAngleDeg}deg)` }}
                className="origin-left transition-transform duration-700 ease-out w-48 sm:w-56 h-3 rounded-r-full -ml-1 mb-14 border border-slate-700 bg-[repeating-linear-gradient(45deg,#f43f5e,#f43f5e_12px,#f8fafc_12px,#f8fafc_24px)] shadow-lg"
              />

              {/* Garis Permukaan Jalan */}
              <div className="absolute bottom-2 left-3 right-3 border-b-2 border-dashed border-slate-800" />
            </div>
          </div>

          {/* 3 Kartu Detail Sensor Gate (7 Kolom) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Status Perangkat</p>
              <div className="mt-2 flex items-center gap-2">
                {gateFault ? (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                    <span className="text-sm font-mono font-bold text-rose-400">
                      RUSAK ({gateFault})
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span className="text-sm font-mono font-bold text-emerald-400">NORMAL</span>
                  </>
                )}
              </div>
              <p className="text-[11px] font-mono text-slate-500 mt-2">
                PWM: {gateFault === 'STUCK' ? 'CUTOFF' : 'ACTIVE'}
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Limit Switch</p>
              <p className="text-sm font-mono font-bold text-white mt-2">
                {gateFault === 'STUCK'
                  ? 'TIMEOUT (>3s)'
                  : isGateOpen
                  ? 'TOP (90°)'
                  : 'BOTTOM (0°)'}
              </p>
              <p className="text-[11px] text-slate-500 mt-2">2x Micro Switch</p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400">Sensor Getar</p>
              <p
                className={`text-sm font-mono font-bold mt-2 ${
                  gateFault === 'IMPACT' ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {gateFault === 'IMPACT' ? 'BENTURAN!' : 'STABIL'}
              </p>
              <p className="text-[11px] text-slate-500 mt-2">
                Sirine: {gateFault === 'IMPACT' ? 'ON (5s)' : 'OFF'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sistem Keamanan Kebakaran & Lingkungan (Node 2) */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Proteksi Kebakaran & Lingkungan (Node 2 — ESP32-S3)
              </h2>
              <p className="text-xs text-slate-400">
                Pemantauan suhu DHT22, asap MQ-2, dan Flame Sensor dengan pemicu evakuasi ESP-NOW
              </p>
            </div>
          </div>

          <button
            onClick={() => triggerFireTest(!fireEmergency)}
            className={`text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer transition ${
              fireEmergency
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-rose-600 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/20'
            }`}
          >
            {fireEmergency ? 'Matikan Simulasi Kebakaran' : 'Uji Trigger Kebakaran'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Suhu + Threshold Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Suhu (DHT22)</span>
              <Thermometer className="w-4 h-4 text-rose-400" />
            </div>
            <p
              className={`text-2xl font-mono font-bold ${
                summary.temperature > 50 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {summary.temperature}°C
            </p>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${tempPercent}%` }}
                className={`h-full transition-all duration-500 ${
                  summary.temperature > 50
                    ? 'bg-rose-500'
                    : summary.temperature > 38
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
              />
            </div>
            <p className="text-[11px] font-mono text-slate-500">LIMIT BAHAYA: &gt; 50.0°C</p>
          </div>

          {/* Kelembapan */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Kelembapan Udara</span>
              <Wind className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-mono font-bold text-white">{summary.humidity}%</p>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min(100, summary.humidity)}%` }}
                className="h-full bg-cyan-400 transition-all duration-500"
              />
            </div>
            <p className="text-[11px] font-mono text-slate-500">RELATIVE HUMIDITY</p>
          </div>

          {/* Kadar Asap + Threshold Bar */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Kadar Asap (MQ-2)</span>
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </div>
            <p
              className={`text-2xl font-mono font-bold ${
                summary.smokePpm > 300 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {summary.smokePpm} <span className="text-xs font-normal text-slate-400">ppm</span>
            </p>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                style={{ width: `${smokePercent}%` }}
                className={`h-full transition-all duration-500 ${
                  summary.smokePpm > 300
                    ? 'bg-rose-500'
                    : summary.smokePpm > 180
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
              />
            </div>
            <p className="text-[11px] font-mono text-slate-500">LIMIT BAHAYA: &gt; 300 ppm</p>
          </div>

          {/* Flame Sensor */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Titik Api (Flame)</span>
              <Flame className="w-4 h-4 text-rose-400" />
            </div>
            <p
              className={`text-lg font-mono font-extrabold my-2 ${
                fireEmergency ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
              }`}
            >
              {fireEmergency ? 'API TERDETEKSI!' : 'AMAN (NO FLAME)'}
            </p>
            <p className="text-[11px] font-mono text-slate-500">IR FLAME DETECTOR</p>
          </div>
        </div>
      </section>

      {/* 3. Monitoring Kelistrikan Sistem (Modul PZEM) */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Telemetri Kelistrikan Pos Parkir (Modul PZEM)
            </h2>
            <p className="text-xs text-slate-400">
              Pengukuran tegangan, arus beban, daya aktif, dan akumulasi energi
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-400" /> Tegangan (AC)
            </p>
            <p className="text-2xl font-mono font-bold text-white mt-2">{summary.voltage} V</p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Arus Listrik</p>
            <p className="text-2xl font-mono font-bold text-white mt-2">{summary.current} A</p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Daya Aktif</p>
            <p className="text-2xl font-mono font-bold text-amber-400 mt-2">
              {summary.powerWatt} W
            </p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Akumulasi Energi</p>
            <p className="text-2xl font-mono font-bold text-white mt-2">{summary.energyKwh} kWh</p>
          </div>
        </div>
      </section>
    </div>
  );
}