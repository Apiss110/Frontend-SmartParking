import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mqttService } from '../services/mqttService';
import { INITIAL_SLOTS, INITIAL_RFID_LOGS, INITIAL_CONTROL_LOGS } from '../mocks/parkingMockData';
import { fetchRfidLogs, fetchControlLogs } from '../services/api';

const SystemAlertContext = createContext(null);

export function SystemAlertProvider({ children }) {
  const [mqttStatus, setMqttStatus] = useState('DISCONNECTED');
  const [fireEmergency, setFireEmergency] = useState(false);
  const [gateFault, setGateFault] = useState(null); // null | 'IMPACT' | 'STUCK'

  const [nodes, setNodes] = useState([
    { id: 'node-1', name: 'Node 1 — Gate & RFID', board: 'ESP32', online: true, lastSeen: 'Menunggu MQTT' },
    { id: 'node-2', name: 'Node 2 — Fire, Env & Power', board: 'ESP32-S3', online: true, lastSeen: 'Menunggu MQTT' },
    { id: 'node-3', name: 'Node 3 — Vision Slot Cam', board: 'ESP32-CAM', online: true, lastSeen: 'Menunggu MQTT' },
  ]);

  const [slots, setSlots] = useState(INITIAL_SLOTS);
  const [cameraFrameUrl, setCameraFrameUrl] = useState(null);
  const [rfidLogs, setRfidLogs] = useState(INITIAL_RFID_LOGS);
  const [controlLogs, setControlLogs] = useState(INITIAL_CONTROL_LOGS);
  const [commandStatuses, setCommandStatuses] = useState({});

  const [summary, setSummary] = useState({
    totalSlots: 4,
    occupiedCars: 2,
    anomalySlots: 0,
    entryGateStatus: 'TERTUTUP',
    exitGateStatus: 'TERTUTUP',
    temperature: 29.4,
    humidity: 64,
    smokePpm: 42,
    voltage: 220.4,
    current: 0.084,
    powerWatt: 18.5,
    energyKwh: 1.42,
  });

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'info',
      title: 'Sistem Siap Terhubung MQTT',
      message: 'Menunggu aliran telemetri dari node ESP32 dan backend CNN.',
      time: 'Baru saja',
    },
  ]);

  // Ambil histori awal dari REST API saat aplikasi dimuat
  useEffect(() => {
    fetchRfidLogs().then(setRfidLogs);
    fetchControlLogs().then(setControlLogs);
  }, []);

  // Hubungkan ke Broker MQTT
  useEffect(() => {
    mqttService.connect();
    const unsubStatus = mqttService.onStatusChange(setMqttStatus);

    const unsubMsg = mqttService.onMessage((subTopic, data) => {
      const nowTime = new Date().toTimeString().slice(0, 8);

      // 1. Heartbeat Status Node ESP32
      if (subTopic === 'node/status' && data.nodeId) {
        setNodes((prev) =>
          prev.map((n) =>
            n.id === data.nodeId
              ? { ...n, online: Boolean(data.online), lastSeen: nowTime }
              : n
          )
        );
      }

      // 2. Hasil Klasifikasi Slot Kamera CNN
      if (subTopic === 'vision/slots' && Array.isArray(data.slots)) {
        setSlots((prevSlots) =>
          prevSlots.map((existing) => {
            const incoming = data.slots.find((s) => s.id === existing.id);
            if (!incoming) return existing;
            return {
              ...existing,
              status: incoming.status,
              confidence: incoming.confidence ?? existing.confidence,
              detectedLabel:
                incoming.status === 'ANOMALI'
                  ? 'Objek Non-Kendaraan!'
                  : incoming.status === 'MOBIL'
                  ? 'Mobil Terdeteksi'
                  : 'Petak Kosong',
              updatedAt: nowTime,
            };
          })
        );

        if (data.frameUrl) setCameraFrameUrl(data.frameUrl);

        const occupiedCars = data.slots.filter((s) => s.status === 'MOBIL').length;
        const anomalySlots = data.slots.filter((s) => s.status === 'ANOMALI').length;

        setSummary((prev) => ({
          ...prev,
          totalSlots: data.slots.length,
          occupiedCars,
          anomalySlots,
        }));

        if (anomalySlots > 0) {
          setNotifications((prev) => [
            {
              id: Date.now(),
              type: 'warning',
              title: 'Anomali Slot Terdeteksi (CNN)',
              message: `Terdapat ${anomalySlots} petak parkir terhalang benda selain mobil.`,
              time: nowTime,
            },
            ...prev.slice(0, 19),
          ]);
        }
      }

      // 3. Log Tap Kartu RFID & Gerbang IR
      if (subTopic === 'gate/rfid') {
        const newLog = {
          id: Date.now(),
          uid: data.uid || 'UNKNOWN',
          owner: data.owner || 'Tidak Terdaftar',
          plate: data.plate || '-',
          direction: data.direction || 'MASUK',
          status: data.status || 'DENIED',
          note: data.note || '-',
          time: nowTime,
        };
        setRfidLogs((prev) => [newLog, ...prev.slice(0, 49)]);

        if (newLog.status === 'DENIED') {
          setNotifications((prev) => [
            {
              id: Date.now(),
              type: 'warning',
              title: 'Akses RFID Ditolak',
              message: `UID ${newLog.uid} ditolak di gerbang (${newLog.note}).`,
              time: nowTime,
            },
            ...prev.slice(0, 19),
          ]);
        }
      }

      // 4. Kesehatan Mekanik Gate (Limit Switch & Sensor Getar)
      if (subTopic === 'gate/health') {
        setGateFault(data.fault || null);
        setSummary((prev) => ({
          ...prev,
          entryGateStatus: data.entryGate || prev.entryGateStatus,
          exitGateStatus: data.exitGate || prev.exitGateStatus,
        }));

        if (data.fault) {
          setNotifications((prev) => [
            {
              id: Date.now(),
              type: 'danger',
              title: `Kerusakan Gate (${data.fault})`,
              message:
                data.fault === 'STUCK'
                  ? 'Palang tidak mencapai limit switch dalam batas waktu.'
                  : 'Terdeteksi benturan keras pada tiang palang gerbang.',
              time: nowTime,
            },
            ...prev.slice(0, 19),
          ]);
        }
      }

      // 5. Sensor Kebakaran, Lingkungan & PZEM
      if (subTopic === 'safety/env') {
        const isFire = Boolean(data.fireDetected) || data.temperature > 50 || data.smokePpm > 300;
        setFireEmergency(isFire);
        setSummary((prev) => ({
          ...prev,
          temperature: data.temperature ?? prev.temperature,
          humidity: data.humidity ?? prev.humidity,
          smokePpm: data.smokePpm ?? prev.smokePpm,
          voltage: data.voltage ?? prev.voltage,
          current: data.current ?? prev.current,
          powerWatt: data.powerWatt ?? prev.powerWatt,
          energyKwh: data.energyKwh ?? prev.energyKwh,
        }));
      }

      // 6. Balasan ACK dari ESP32 untuk Perintah Controlling
      if (subTopic === 'control/ack' && data.cmdId) {
        const isOk = data.status === 'SUCCESS';
        setCommandStatuses((prev) => ({
          ...prev,
          [data.actionKey]: isOk ? 'SUCCESS' : 'FAILED',
        }));
        setControlLogs((prev) =>
          prev.map((log) =>
            log.cmdId === data.cmdId
              ? { ...log, status: isOk ? 'BERHASIL' : 'GAGAL' }
              : log
          )
        );
      }
    });

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, []);

  // Fungsi Pengirim Perintah Controlling via MQTT dengan Timeout 5 Detik
  const sendMqttCommand = useCallback(
    ({ actionKey, actionCode, label, targetNode, operator, fallbackEffect }) => {
      const cmdId = `cmd_${Date.now()}`;
      const nowTime = new Date().toTimeString().slice(0, 8);

      setCommandStatuses((prev) => ({ ...prev, [actionKey]: 'WAITING' }));
      setControlLogs((prev) => [
        {
          id: Date.now(),
          cmdId,
          command: label,
          targetNode,
          operator,
          time: nowTime,
          status: 'MENUNGGU',
        },
        ...prev,
      ]);

      const published = mqttService.publishCommand('control/cmd', {
        cmdId,
        actionKey,
        action: actionCode,
        operator,
      });

      // Timeout 5 detik jika ESP32 tidak membalas ACK
      setTimeout(() => {
        setCommandStatuses((prev) => {
          if (prev[actionKey] !== 'WAITING') return prev;
          return { ...prev, [actionKey]: published ? 'FAILED' : 'FAILED' };
        });
        setControlLogs((prev) =>
          prev.map((log) =>
            log.cmdId === cmdId && log.status === 'MENUNGGU'
              ? { ...log, status: 'GAGAL' }
              : log
          )
        );
      }, 5000);

      if (fallbackEffect && mqttStatus !== 'CONNECTED') {
        fallbackEffect();
      }
    },
    [mqttStatus]
  );

  const availableSlots = Math.max(
    0,
    summary.totalSlots - summary.occupiedCars - summary.anomalySlots
  );

  return (
    <SystemAlertContext.Provider
      value={{
        mqttStatus,
        fireEmergency,
        setFireEmergency,
        gateFault,
        setGateFault,
        nodes,
        setNodes,
        slots,
        setSlots,
        cameraFrameUrl,
        rfidLogs,
        controlLogs,
        commandStatuses,
        sendMqttCommand,
        summary,
        setSummary,
        availableSlots,
        notifications,
        setNotifications,
      }}
    >
      {children}
    </SystemAlertContext.Provider>
  );
}

export const useSystemAlert = () => useContext(SystemAlertContext);