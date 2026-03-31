export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  class: string;
  confidence: number;
}

export interface Detection {
  id: string;
  imageUrl: string;
  result: 'Crack Detected' | 'No Crack' | 'Processing';
  confidence: number;
  crackType?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'processing' | 'processed';
  predictions?: BoundingBox[];
  imageWidth?: number;
  imageHeight?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SensorData {
  id?: string;
  temperature: number;
  humidity: number;
  load: number;
  vibrationX: number;
  vibrationY: number;
  vibrationZ: number;
  vibrationMagnitude: number;
  pressure?: number;
  createdAt: string | number;
}

export interface SystemStatus {
  id: string;
  component: 'esp32-cam' | 'arduino' | 'yolov8' | 'database';
  status: 'online' | 'offline' | 'warning';
  lastPing: string;
  message?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Alert {
  id: string;
  type: 'crack_detected' | 'sensor_anomaly' | 'system_offline';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  read: boolean;
  resolved: boolean;
  detectionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SystemConfig {
  id: string;
  esp32CamUrl?: string;
  captureInterval: number;
  alertEmailEnabled: boolean;
  alertEmail?: string;
  temperatureThreshold: number;
  loadThreshold: number;
  vibrationThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalDetections: number;
  crackDetections: number;
  avgConfidence: number;
  onlineComponents: number;
  totalComponents: number;
  recentAlerts: number;
}

export interface ChartData {
  date: string;
  detections: number;
  cracks: number;
}

export interface WebSocketMessage {
  type: 'detection' | 'sensor' | 'status' | 'alert';
  data: Detection | SensorData | SystemStatus | Alert;
}
