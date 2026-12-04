import { useState, useEffect } from 'react';
import {
  Sliders,
  Loader2,
  CheckCircle2,
  XCircle,
  DoorOpen,
  DoorClosed,
  Volume2,
  Flame,
  RotateCcw,
  Camera,
  CreditCard,
  Plus,
} from 'lucide-react';
import { INITIAL_REGISTERED_CARDS } from '../../mocks/parkingMockData';
import {
  fetchRegisteredCards,
  registerRfidCard,
  toggleRfidCardStatus,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSystemAlert } from '../../context/SystemAlertContext';

export default function ControllingTab() {
  const { user } = useAuth();
  const {
    mqttStatus,
    controlLogs,
    commandStatuses,
    sendMqttCommand,
    setSummary,
    fireEmergency,
    setFireEmergency,
    setGateFault,
  } = useSystemAlert();

  // State Manajemen Kartu RFID
  const [cards, setCards] = useState(INITIAL_REGISTERED_CARDS);
  const [newUid, setNewUid] = useState('');
  const [newOwner, setNewOwner] = useState('');
  const [newPlate, setNewPlate] = useState('');

  useEffect(() => {
    fetchRegisteredCards().then((data) => {
      if (Array.isArray(data)) setCards(data);
    });
  }, []);

  const executeCommand = (cmdKey, actionCode, commandLabel, targetNode, fallbackEffect) => {
    sendMqttCommand({
      actionKey: cmdKey,
      actionCode,
      label: commandLabel,
      targetNode,
      operator: user?.name || 'Operator',
      fallbackEffect,
    });
  };

  const renderStatusBadge = (cmdKey) => {
    const status = commandStatuses[cmdKey];
    if (!status) return <span className="text-[11px] text-slate-500">Siap dijalankan</span>;
    if (status === 'WAITING') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Menunggu Respons...
        </span>
      );
    }
    if (status === 'SUCCESS') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Berhasil (ACK OK)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400">
        <XCircle className="w-3.5 h-3.5" />
        Gagal (Timeout)
      </span>
    );
  };

  const handleAddCard = async (e) => {
    e.preventDefault();
    if (!newUid.trim() || !newOwner.trim()) return;

    const payload = {
      uid: newUid.trim().toUpperCase(),
      owner: newOwner.trim(),
      plate: newPlate.trim().toUpperCase() || '-',
    };

    const savedCard = await registerRfidCard(payload);
    setCards((prev) => [{ ...savedCard, active: true }, ...prev]);
    setNewUid('');
    setNewOwner('');
    setNewPlate('');
  };

  const handleToggleCard = async (uid, currentActive) => {
    const nextActive = !currentActive;
    await toggleRfidCardStatus(uid, nextActive);
    setCards((prev) =>
      prev.map((c) => (c.uid === uid ? { ...c, active: nextActive } : c))
    );
  };

  const COMMAND_BUTTONS = [
    {
      key: 'open_in',
      code: 'OPEN_ENTRY_GATE',
      label: 'Buka Palang Masuk',
      node: 'Node 1 — Gate',
      icon: DoorOpen,
      effect: () => setSummary((p) => ({ ...p, entryGateStatus: 'TERBUKA' })),
    },
    {
      key: 'close_in',
      code: 'CLOSE_ENTRY_GATE',
      label: 'Tutup Palang Masuk',
      node: 'Node 1 — Gate',
      icon: DoorClosed,
      effect: () => setSummary((p) => ({ ...p, entryGateStatus: 'TERTUTUP' })),
    },
    {
      key: 'siren_on',
      code: 'TRIGGER_SIREN',
      label: 'Bunyikan Sirine (5 dtk)',
      node: 'Node 1 — Gate',
      icon: Volume2,
      effect: null,
    },
    {
      key: 'fire_toggle',
      code: fireEmergency ? 'DISABLE_FIRE_MODE' : 'ENABLE_FIRE_MODE',
      label: fireEmergency ? 'Matikan Mode Kebakaran' : 'Aktifkan Mode Evakuasi',
      node: 'All Nodes (ESP-NOW)',
      icon: Flame,
      effect: () => setFireEmergency((prev) => !prev),
    },
    {
      key: 'reset_gate',
      code: 'RESET_GATE_FAULT',
      label: 'Reset Status Gate Rusak',
      node: 'Node 1 — Gate',
      icon: RotateCcw,
      effect: () => setGateFault(null),
    },
    {
      key: 'calibrate_cam',
      code: 'CALIBRATE_CNN_BASELINE',
      label: 'Kalibrasi Parkir Kosong',
      node: 'Node 3 — Vision CAM',
      icon: Camera,
      effect: null,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Panel Kendali Perangkat & Indikator Status ACK */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Panel Kendali Aktuator & Sistem IoT
              </h2>
              <p className="text-xs text-slate-400">
                Setiap perintah dikirim via MQTT dan menunggu balasan (ACK) dari ESP32 dalam 5 detik
              </p>
            </div>
          </div>

          <span className="text-xs px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
            Status Broker: <strong className="text-blue-400">{mqttStatus}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMMAND_BUTTONS.map((cmd) => {
            const Icon = cmd.icon;
            const isWaiting = commandStatuses[cmd.key] === 'WAITING';
            return (
              <div
                key={cmd.key}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">{cmd.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{cmd.node}</p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-900">
                  {renderStatusBadge(cmd.key)}
                  <button
                    disabled={isWaiting}
                    onClick={() =>
                      executeCommand(cmd.key, cmd.code, cmd.label, cmd.node, cmd.effect)
                    }
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white transition cursor-pointer"
                  >
                    Kirim
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Riwayat Perintah Controlling & Manajemen Kartu RFID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-base font-bold text-white mb-1">
            Riwayat Aktivitas Controlling
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Dokumentasi seluruh perintah yang dikirimkan melalui portal website
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="py-2.5 px-3">Waktu</th>
                  <th className="py-2.5 px-3">Perintah</th>
                  <th className="py-2.5 px-3">Target</th>
                  <th className="py-2.5 px-3">Eksekutor</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {controlLogs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-mono text-slate-300">{item.time}</td>
                    <td className="py-2.5 px-3 font-medium text-white">{item.command}</td>
                    <td className="py-2.5 px-3 text-slate-400">{item.targetNode}</td>
                    <td className="py-2.5 px-3 text-slate-300">{item.operator}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-semibold px-2 py-0.5 rounded ${
                          item.status === 'BERHASIL'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : item.status === 'MENUNGGU'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Manajemen Akses Kartu RFID */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">Manajemen Kartu RFID</h2>
              <p className="text-xs text-slate-400">Registrasi atau blokir UID kendaraan</p>
            </div>
          </div>

          <form onSubmit={handleAddCard} className="space-y-2.5">
            <input
              type="text"
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              placeholder="UID Kartu (cth: B1:4C:90:2A)"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="Nama Pemilik"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={newPlate}
                onChange={(e) => setNewPlate(e.target.value)}
                placeholder="Plat Nomor"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2 rounded-lg transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Daftarkan Kartu RFID
            </button>
          </form>

          <div className="space-y-2 max-h-56 overflow-y-auto pt-2 border-t border-slate-800">
            {cards.map((card) => (
              <div
                key={card.uid}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-bold text-white">{card.owner}</p>
                  <p className="text-[11px] font-mono text-slate-400">
                    {card.uid} • {card.plate}
                  </p>
                </div>
                <button
                  onClick={() => handleToggleCard(card.uid, card.active)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border cursor-pointer ${
                    card.active
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  }`}
                >
                  {card.active ? 'Aktif' : 'Diblokir'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}