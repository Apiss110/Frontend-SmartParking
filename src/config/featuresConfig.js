import { Camera, ShieldAlert, BarChart3, Sliders } from 'lucide-react';
import VisionSlotTab from '../features/vision-slot/VisionSlotTab';
import GateSafetyTab from '../features/gate-safety/GateSafetyTab';
import AnalyticsTab from '../features/analytics/AnalyticsTab';
import ControllingTab from '../features/controlling/ControllingTab';

export const FEATURES_CONFIG = [
  {
    id: 'vision',
    title: 'Monitoring Slot & Vision CNN',
    shortTitle: 'Slot & Vision',
    description: 'Deteksi okupansi slot via kamera CNN (Mobil/Kosong/Anomali), denah parkir, dan live log RFID gerbang.',
    category: 'Monitoring',
    nodeLabel: 'Node 1 & Node 3 (CAM)',
    icon: Camera,
    accentColor: 'blue',
    component: VisionSlotTab,
  },
  {
    id: 'safety',
    title: 'Keamanan Gate, Kebakaran & Daya',
    shortTitle: 'Gate & Fire Safety',
    description: 'Diagnostik kondisi mekanik palang, deteksi suhu/asap/api darurat, serta konsumsi daya listrik PZEM.',
    category: 'Monitoring',
    nodeLabel: 'Node 1 & Node 2 (Safety)',
    icon: ShieldAlert,
    accentColor: 'rose',
    component: GateSafetyTab,
  },
  {
    id: 'analytics',
    title: 'Pengolahan Data & Statistik',
    shortTitle: 'Pengolahan Data',
    description: 'Grafik tren historis, statistik Min/Max/Avg (1–30 hari), persentase okupansi, dan analisis jam sibuk.',
    category: 'Analytics',
    nodeLabel: 'Database & Server',
    icon: BarChart3,
    accentColor: 'emerald',
    component: AnalyticsTab,
  },
  {
    id: 'control',
    title: 'Controlling & Manajemen RFID',
    shortTitle: 'Controlling',
    description: 'Kendali manual palang, sirine, reset status gate/kebakaran, riwayat perintah, dan registrasi kartu RFID.',
    category: 'Controlling',
    nodeLabel: 'All ESP32 Nodes',
    icon: Sliders,
    accentColor: 'amber',
    component: ControllingTab,
  },
  // Jika nanti ada fitur baru dari tim IoT/Web, cukup tambahkan objek baru di bawah ini.
];