import {
  ShieldAlert,
  Wrench,
  Flame,
  Thermometer,
  Wind,
  Zap,
  CheckCircle2,
  AlertTriangle,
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
      {/* 1. Diagnostik Kesehatan Mekanik Gate (Node 1) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Wrench className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Diagnostik Kesehatan & Mekanik Gate (Node 1)
              </h2>
              <p className="text-xs text-slate-400">
                Pemantauan Limit Switch batas sudut servo dan Sensor Getar anti-tabrak
              </p>
            </div>
          </div>

          {/* Tombol Simulasi Fault Gate */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => triggerGateTest('IMPACT')}
              className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer"
            >
              Simulasi Benturan
            </button>
            <button
              onClick={() => triggerGateTest('STUCK')}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
            >
              Simulasi Palang Macet
            </button>
            {gateFault && (
              <button
                onClick={() => triggerGateTest(null)}
                className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
              >
                Reset Normal
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Status Umum Perangkat Gate</p>
            <div className="mt-2 flex items-center gap-2">
              {gateFault ? (
                <>
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                  <span className="text-base font-bold text-rose-400">
                    RUSAK ({gateFault})
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-base font-bold text-emerald-400">NORMAL / SEHAT</span>
                </>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Proteksi motor stall current: {gateFault === 'STUCK' ? 'PWM DIPUTUS' : 'STANDBY'}
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Feedback Limit Switch Palang</p>
            <p className="text-base font-bold text-white mt-2">
              {gateFault === 'STUCK'
                ? 'TIMEOUT (> 3.0 Detik)'
                : fireEmergency
                ? 'LIMIT ATAS (90° TERBUKA)'
                : 'LIMIT BAWAH (0° TERTUTUP)'}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              2x Micro Limit Switch (Masuk & Keluar)
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Sensor Getar Tiang Palang</p>
            <p
              className={`text-base font-bold mt-2 ${
                gateFault === 'IMPACT' ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {gateFault === 'IMPACT' ? 'GUNCANGAN KERAS TERDETEKSI' : 'TIDAK ADA BENTURAN'}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              Sirine Otomatis: {gateFault === 'IMPACT' ? 'AKTIF (5 Detik)' : 'MATI'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Sistem Keamanan Kebakaran & Lingkungan (Node 2) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-rose-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Monitoring Kebakaran & Lingkungan Parkir (Node 2)
              </h2>
              <p className="text-xs text-slate-400">
                Integrasi DHT22, Sensor Asap MQ-2, dan Flame Sensor dengan broadcast ESP-NOW
              </p>
            </div>
          </div>

          <button
            onClick={() => triggerFireTest(!fireEmergency)}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg cursor-pointer transition ${
              fireEmergency
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-rose-600 text-white hover:bg-rose-500'
            }`}
          >
            {fireEmergency ? 'Matikan Simulasi Kebakaran' : 'Uji Trigger Kebakaran'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Suhu Ruangan (DHT22)</span>
              <Thermometer className="w-4 h-4 text-rose-400" />
            </div>
            <p
              className={`text-2xl font-bold mt-2 ${
                summary.temperature > 50 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {summary.temperature} °C
            </p>
            <p className="text-xs text-slate-500 mt-1">Ambang Darurat: &gt; 50.0 °C</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Kelembapan Udara</span>
              <Wind className="w-4 h-4 text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-white mt-2">{summary.humidity} %</p>
            <p className="text-xs text-slate-500 mt-1">Kondisi sirkulasi normal</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Konsentrasi Asap (MQ-2)</span>
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </div>
            <p
              className={`text-2xl font-bold mt-2 ${
                summary.smokePpm > 300 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {summary.smokePpm} ppm
            </p>
            <p className="text-xs text-slate-500 mt-1">Ambang Bahaya: &gt; 300 ppm</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Deteksi Titik Api (Flame)</span>
              <Flame className="w-4 h-4 text-rose-400" />
            </div>
            <p
              className={`text-lg font-bold mt-2 ${
                fireEmergency ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {fireEmergency ? 'API TERDETEKSI!' : 'AMAN (TIDAK ADA API)'}
            </p>
            <p className="text-xs text-slate-500 mt-1">Sensor Inframerah Api</p>
          </div>
        </div>
      </section>

      {/* 3. Monitoring Konsumsi Kelistrikan (Modul PZEM) */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-amber-400" />
          <div>
            <h2 className="text-base font-bold text-white">
              Monitoring Kelistrikan Sistem (Modul PZEM)
            </h2>
            <p className="text-xs text-slate-400">
              Pemantauan tegangan, arus, daya aktif, dan akumulasi energi operasional pos parkir
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Tegangan (Voltage)</p>
            <p className="text-2xl font-bold text-white mt-1.5">220.4 V</p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Arus Listrik (Current)</p>
            <p className="text-2xl font-bold text-white mt-1.5">0.084 A</p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Daya Aktif (Power)</p>
            <p className="text-2xl font-bold text-amber-400 mt-1.5">{summary.powerWatt} W</p>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400">Total Energi (Energy)</p>
            <p className="text-2xl font-bold text-white mt-1.5">1.42 kWh</p>
          </div>
        </div>
      </section>
    </div>
  );
}