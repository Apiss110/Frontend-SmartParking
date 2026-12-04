import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  CarFront,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Cpu,
  Camera,
  CreditCard,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SYSTEM_HIGHLIGHTS = [
  {
    icon: Cpu,
    title: 'Arsitektur 3-Node ESP32',
    desc: 'Komunikasi hybrid MQTT & ESP-NOW dengan latensi rendah.',
  },
  {
    icon: Camera,
    title: 'Computer Vision CNN 3 Kelas',
    desc: 'Deteksi otomatis slot kosong, mobil terparkir, dan objek anomali.',
  },
  {
    icon: CreditCard,
    title: 'Akses Gerbang RFID & IR',
    desc: 'Validasi UID real-time dengan sensor lintas dan anti-benturan.',
  },
  {
    icon: Flame,
    title: 'Protokol Evakuasi Kebakaran',
    desc: 'Pembukaan palang darurat otomatis saat terdeteksi asap atau api.',
  },
];

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/portal" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Harap isi username dan password terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(username, password);
      navigate('/portal', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk ke sistem.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-asphalt-grid flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* Sisi Kiri: Showcase Arsitektur Smart Parking (7 Kolom) */}
        <div className="lg:col-span-7 p-8 sm:p-10 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950/40 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between relative overflow-hidden">
          {/* Dekorasi Garis Marka Parkir */}
          <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-mono mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              KELOMPOK 6 • PROJECT AKHIR IOT
            </div>

            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
                <CarFront className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  SmartPark IoT
                </h1>
                <p className="text-xs font-mono text-blue-400 uppercase tracking-widest">
                  Command & Monitoring Center
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Platform kendali terpusat untuk pemantauan okupansi area parkir berbasis
              pengolahan citra CNN, manajemen akses gerbang RFID, serta sistem mitigasi
              keselamatan terintegrasi.
            </p>
          </div>

          {/* Grid Fitur Utama */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-8">
            {SYSTEM_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 hover:border-slate-700 transition"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-2.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-white">{item.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-4 border-t border-slate-800/80">
            <span>BROKER: HIVEMQ WEBSOCKET</span>
            <span>STATUS: READY</span>
          </div>
        </div>

        {/* Sisi Kanan: Form Autentikasi Petugas (5 Kolom) */}
        <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center bg-slate-950/60">
          <div className="mb-7">
            <h2 className="text-xl font-bold text-white">Autentikasi Operator</h2>
            <p className="text-xs text-slate-400 mt-1">
              Masuk menggunakan akun petugas atau administrator untuk mengakses kontrol gerbang.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2.5 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin / petugas"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-slate-500 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 text-white font-semibold py-3 rounded-xl transition cursor-pointer shadow-lg shadow-blue-600/25 inline-flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Memverifikasi Sesi...' : 'Masuk ke Command Center'}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Kredensial Pengujian:</span>
            <code className="font-mono bg-slate-900 px-3 py-1 rounded-lg border border-slate-800 text-blue-300">
              admin / 123
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}