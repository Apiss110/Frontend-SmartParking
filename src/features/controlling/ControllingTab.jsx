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

const DECK_THEME = {
  blue: 'border-slate-800 hover:border-blue-500/40',
  amber: 'border-slate-800 hover:border-amber-500/40',
  rose: 'border-rose-500/30 hover:border-rose-500/60 bg-rose-950/10',
};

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
    if (!status) {
      return <span className="text-[11px] font-mono text-slate-500">READY</span>;
    }
    if (status === 'WAITING') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-amber-300">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          MENUNGGU ACK...
        </span>
      );
    }
    if (status === 'SUCCESS') {
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          BERHASIL (OK)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-rose-400">
        <XCircle className="w-3.5 h-3.5" />
        GAGAL (TIMEOUT)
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
      theme: 'blue',
      icon: DoorOpen,
      effect: () => setSummary((p) => ({ ...p, entryGateStatus: 'TERBUKA' })),
    },
    {
      key: 'close_in',
      code: 'CLOSE_ENTRY_GATE',
      label: 'Tutup Palang Masuk',
      node: 'Node 1 — Gate',
      theme: 'blue',
      icon: DoorClosed,
      effect: () => setSummary((p) => ({ ...p, entryGateStatus: 'TERTUTUP' })),
    },
    {
      key: 'siren_on',
      code: 'TRIGGER_SIREN',
      label: 'Bunyikan Sirine (5 dtk)',
      node: 'Node 1 — Gate',
      theme: 'amber',
      icon: Volume2,
      effect: null,
    },
    {
      key: 'fire_toggle',
      code: fireEmergency ? 'DISABLE_FIRE_MODE' : 'ENABLE_FIRE_MODE',
      label: fireEmergency ? 'Matikan Mode Kebakaran' : 'Aktifkan Mode Evakuasi',
      node: 'All Nodes (ESP-NOW)',
      theme: 'rose',
      icon: Flame,
      effect: () => setFireEmergency((prev) => !prev),
    },
    {
      key: 'reset_gate',
      code: 'RESET_GATE_FAULT',
      label: 'Reset Status Gate Rusak',
      node: 'Node 1 — Gate',
      theme: 'amber',
      icon: RotateCcw,
      effect: () => setGateFault(null),
    },
    {
      key: 'calibrate_cam',
      code: 'CALIBRATE_CNN_BASELINE',
      label: 'Kalibrasi Parkir Kosong',
      node: 'Node 3 — Vision CAM',
      theme: 'blue',
      icon: Camera,
      effect: null,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Control Deck Aktuator IoT */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Control Deck Aktuator & Protokol Darurat
              </h2>
              <p className="text-xs text-slate-400">
                Perintah dipublikasikan via MQTT dengan verifikasi ACK otomatis dari ESP32
              </p>
            </div>
          </div>

          <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
            BROKER: <strong className="text-emerald-400">{mqttStatus}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COMMAND_BUTTONS.map((cmd) => {
            const Icon = cmd.icon;
            const isWaiting = commandStatuses[cmd.key] === 'WAITING';
            return (
              <div
                key={cmd.key}
                className={`bg-slate-950 border rounded-2xl p-4 flex flex-col justify-between gap-4 transition ${
                  DECK_THEME[cmd.theme] || DECK_THEME.blue
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">{cmd.label}</p>
                    <p className="text-[11px] font-mono text-slate-500 mt-0.5">{cmd.node}</p>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Bar Progress Animasi saat Waiting */}
                {isWaiting && (
                  <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-amber-400 animate-pulse rounded-full" />
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-900">
                  {renderStatusBadge(cmd.key)}
                  <button
                    disabled={isWaiting}
                    onClick={() =>
                      executeCommand(cmd.key, cmd.code, cmd.label, cmd.node, cmd.effect)
                    }
                    className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg text-white transition cursor-pointer disabled:bg-slate-800 ${
                      cmd.theme === 'rose'
                        ? 'bg-rose-600 hover:bg-rose-500'
                        : 'bg-blue-600 hover:bg-blue-500'
                    }`}
                  >
                    Eksekusi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Riwayat Perintah & Manajemen Kartu RFID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-base font-bold text-white mb-1">
            Riwayat Eksekusi Controlling
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Catatan audit seluruh perintah yang dikirimkan melalui dashboard
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                  <th className="py-2.5 px-3">Waktu</th>
                  <th className="py-2.5 px-3">Perintah</th>
                  <th className="py-2.5 px-3">Target</th>
                  <th className="py-2.5 px-3">Operator</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs">
                {controlLogs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 font-mono text-slate-300">{item.time}</td>
                    <td className="py-2.5 px-3 font-semibold text-white">{item.command}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">{item.targetNode}</td>
                    <td className="py-2.5 px-3 text-slate-300">{item.operator}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded ${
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
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-cyan-400" />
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
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-blue-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="Nama Pemilik"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={newPlate}
                onChange={(e) => setNewPlate(e.target.value)}
                placeholder="Plat Nomor"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2.5 rounded-xl transition cursor-pointer shadow-lg shadow-blue-600/20"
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
                  className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg border cursor-pointer transition ${
                    card.active
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
                  }`}
                >
                  {card.active ? 'AKTIF' : 'DIBLOKIR'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}