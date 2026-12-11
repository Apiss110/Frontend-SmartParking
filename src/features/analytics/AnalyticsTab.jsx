import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Calendar, Database, Clock, Info, TrendingUp } from 'lucide-react';
import { fetchAnalyticsData } from '../../services/api';
import { ANALYTICS_BY_RANGE } from '../../mocks/parkingMockData';

const RANGE_OPTIONS = [
  { id: '1d', label: '1 Hari' },
  { id: '3d', label: '3 Hari' },
  { id: '7d', label: '7 Hari' },
  { id: '14d', label: '14 Hari' },
  { id: '30d', label: '30 Hari' },
];

export default function AnalyticsTab() {
  const [selectedRange, setSelectedRange] = useState('7d');
  const [data, setData] = useState(ANALYTICS_BY_RANGE['7d']);

  useEffect(() => {
    let active = true;
    fetchAnalyticsData(selectedRange).then((res) => {
      if (active && res) setData(res);
    });
    return () => {
      active = false;
    };
  }, [selectedRange]);

  const sensorCards = [
    { title: 'Suhu Area Parkir (DHT22)', ...data.sensors.temperature, color: 'text-rose-400' },
    { title: 'Kadar Asap (MQ-2)', ...data.sensors.smoke, color: 'text-amber-400' },
    { title: 'Daya Listrik (PZEM)', ...data.sensors.power, color: 'text-blue-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Bar Filter Periode Wajib (1, 3, 7, 14, 30 Hari) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm text-slate-300">
          <Calendar className="w-4 h-4 text-blue-400" />
          <span className="font-bold">Rentang Periode Data:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelectedRange(opt.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
                selectedRange === opt.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Keterangan Ketersediaan Data Parsial */}
      {data.isPartialData && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl px-4 py-3.5 flex items-start gap-3 text-xs text-blue-200">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <p>
            <strong>Informasi Ketersediaan Data Historis:</strong> Database saat ini baru menyimpan
            rekaman operasional selama <strong>{data.availableDays} hari terakhir</strong> (belum
            mencapai penuh {data.label.toLowerCase()}). Seluruh grafik dan statistik di bawah
            dihitung berdasarkan data yang tersedia.
          </p>
        </div>
      )}

      {/* Metadata Jumlah Data & Analitik Tambahan Parkir */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Data Tercatat</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-mono font-bold text-white mt-2">
            {data.totalRecords.toLocaleString('id-ID')}{' '}
            <span className="text-xs font-sans font-normal text-slate-400">baris</span>
          </p>
          <p className="text-[11px] font-mono text-slate-500 mt-1">Update: {data.lastUpdated}</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Occupancy Rate</span>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-mono font-bold text-blue-400 mt-2">
            {data.parkingMetrics.occupancyRate}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Rata-rata durasi: {data.parkingMetrics.avgDwellMinutes} menit
          </p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Kejadian Anomali CNN</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-mono font-bold text-amber-400 mt-2">
            {data.parkingMetrics.anomalyCount}{' '}
            <span className="text-xs font-sans font-normal text-slate-400">kali</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Objek non-mobil pada slot</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <p className="text-xs text-slate-400">Insiden Kerusakan Gate</p>
          <p className="text-2xl font-mono font-bold text-rose-400 mt-2">
            {data.parkingMetrics.gateIncidentCount}{' '}
            <span className="text-xs font-sans font-normal text-slate-400">insiden</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Benturan / limit switch timeout</p>
        </div>
      </div>

      {/* Statistik Wajib per Parameter Numerik: Min, Rata-Rata, Max */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sensorCards.map((item) => (
          <div
            key={item.title}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4"
          >
            <h3 className="text-sm font-bold text-white">{item.title}</h3>
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                <p className="text-[10px] font-sans text-slate-400 uppercase">Min</p>
                <p className="text-base font-bold text-slate-200 mt-0.5">
                  {item.min}
                  <span className="text-[11px] font-normal text-slate-400">{item.unit}</span>
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                <p className="text-[10px] font-sans text-slate-400 uppercase">Rata-Rata</p>
                <p className={`text-base font-bold mt-0.5 ${item.color}`}>
                  {item.avg}
                  <span className="text-[11px] font-normal opacity-80">{item.unit}</span>
                </p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                <p className="text-[10px] font-sans text-slate-400 uppercase">Max</p>
                <p className="text-base font-bold text-slate-200 mt-0.5">
                  {item.max}
                  <span className="text-[11px] font-normal text-slate-400">{item.unit}</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grafik Time-Series & Peak Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-base font-bold text-white mb-1">
            Grafik Tren Okupansi (%) & Suhu ({data.label})
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Perubahan tingkat keterisian parkir dan suhu lingkungan berdasarkan waktu
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.timeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="waktu" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070b14',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="okupansi"
                  name="Okupansi (%)"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.2}
                />
                <Area
                  type="monotone"
                  dataKey="suhu"
                  name="Suhu (°C)"
                  stroke="#f43f5e"
                  fill="#f43f5e"
                  fillOpacity={0.15}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-base font-bold text-white mb-1">
            Analisis Jam Sibuk (Peak Hours)
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Akumulasi frekuensi kendaraan masuk pada jam operasional
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.peakHours}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="jam" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070b14',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="kendaraan"
                  name="Jumlah Kendaraan"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}