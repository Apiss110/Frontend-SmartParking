import mqtt from 'mqtt';

const BROKER_URL = import.meta.env.VITE_MQTT_BROKER_URL || 'ws://broker.hivemq.com:8000/mqtt';
export const TOPIC_PREFIX = import.meta.env.VITE_MQTT_TOPIC_PREFIX || 'smartpark/kelompok1';

class MqttService {
  constructor() {
    this.client = null;
    this.messageHandlers = new Set();
    this.statusHandlers = new Set();
    this.currentStatus = 'DISCONNECTED';
  }

  connect() {
    if (this.client) return;

    this.updateStatus('CONNECTING');
    this.client = mqtt.connect(BROKER_URL, {
      clientId: `smartpark_web_${Math.random().toString(16).slice(2, 8)}`,
      clean: true,
      connectTimeout: 5000,
      reconnectPeriod: 3000,
    });

    this.client.on('connect', () => {
      this.updateStatus('CONNECTED');
      this.client.subscribe(`${TOPIC_PREFIX}/#`, { qos: 1 });
    });

    this.client.on('reconnect', () => {
      this.updateStatus('RECONNECTING');
    });

    this.client.on('offline', () => {
      this.updateStatus('DISCONNECTED');
    });

    this.client.on('error', (err) => {
      console.error('[MQTT Error]:', err);
      this.updateStatus('ERROR');
    });

    this.client.on('message', (topic, payloadBuffer) => {
      try {
        const raw = payloadBuffer.toString();
        const data = JSON.parse(raw);
        const subTopic = topic.replace(`${TOPIC_PREFIX}/`, '');
        this.messageHandlers.forEach((cb) => cb(subTopic, data));
      } catch (err) {
        console.warn('[MQTT] Payload bukan JSON valid:', err);
      }
    });
  }

  publishCommand(subTopic, payload) {
    if (!this.client || !this.client.connected) {
      return false;
    }
    this.client.publish(
      `${TOPIC_PREFIX}/${subTopic}`,
      JSON.stringify(payload),
      { qos: 1 }
    );
    return true;
  }

  onMessage(callback) {
    this.messageHandlers.add(callback);
    return () => this.messageHandlers.delete(callback);
  }

  onStatusChange(callback) {
    this.statusHandlers.add(callback);
    callback(this.currentStatus);
    return () => this.statusHandlers.delete(callback);
  }

  updateStatus(status) {
    this.currentStatus = status;
    this.statusHandlers.forEach((cb) => cb(status));
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      this.client = null;
      this.updateStatus('DISCONNECTED');
    }
  }
}

export const mqttService = new MqttService();