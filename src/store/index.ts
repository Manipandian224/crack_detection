import { create } from 'zustand';
import type { Detection, SensorData, SystemStatus, Alert, DashboardStats } from '@/types';
import { safeNumber, safeDivision } from '@/lib/utils';

interface AppState {
  // Current view
  currentView: 'dashboard' | 'history' | 'analytics' | 'upload';
  setCurrentView: (view: 'dashboard' | 'history' | 'analytics' | 'upload') => void;
  
  // Detections
  detections: Detection[];
  latestDetection: Detection | null;
  setDetections: (detections: Detection[]) => void;
  addDetection: (detection: Detection) => void;
  
  // Sensor data
  sensorData: SensorData[];
  currentSensorData: SensorData | null;
  setSensorData: (data: SensorData[]) => void;
  setCurrentSensorData: (data: SensorData) => void;
  
  // System status
  systemStatuses: SystemStatus[];
  setSystemStatuses: (statuses: SystemStatus[]) => void;
  updateSystemStatus: (status: SystemStatus) => void;
  
  // Alerts
  alerts: Alert[];
  unreadAlerts: number;
  setAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;
  markAlertRead: (alertId: string) => void;
  
  // Stats
  stats: DashboardStats;
  setStats: (stats: DashboardStats) => void;
  
  // UI state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  
  // Connection status
  isConnected: boolean;
  setConnected: (connected: boolean) => void;
  
  // ESP32-CAM URL
  esp32CamUrl: string;
  setEsp32CamUrl: (url: string) => void;
  
  // Loading states
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Current view
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
  
  // Detections
  detections: [],
  latestDetection: null,
  setDetections: (detections) => set({ 
    detections: Array.from(new Map((detections || []).map(item => [item.id, item])).values()), 
    latestDetection: (detections || [])[0] || null 
  }),
  addDetection: (detection) => set((state) => {
    if (state.detections.some(d => d.id === detection.id)) return state;
    const newDetections = [detection, ...state.detections].slice(0, 100);
    
    // Dynamic Stats Recalculation
    const totalDetections = safeNumber(state.stats.totalDetections) + 1;
    const isCrack = detection.result === 'Crack Detected';
    const crackDetections = safeNumber(state.stats.crackDetections) + (isCrack ? 1 : 0);
    
    // Calculate new rolling average confidence
    const oldTotalConf = safeNumber(state.stats.avgConfidence) * safeNumber(state.stats.totalDetections);
    const newAvgConf = safeDivision(oldTotalConf + safeNumber(detection.confidence), totalDetections);

    return {
      detections: newDetections,
      latestDetection: detection,
      stats: {
        ...state.stats,
        totalDetections,
        crackDetections,
        avgConfidence: newAvgConf
      }
    };
  }),
  
  // Sensor data
  sensorData: [],
  currentSensorData: null,
  setSensorData: (data) => set({ 
    sensorData: Array.from(new Map((data || []).map(item => [item.id, item])).values()) 
  }),
  setCurrentSensorData: (data) => set((state) => {
    const exists = state.sensorData.some(d => d.id === data.id);
    return {
      currentSensorData: data,
      sensorData: exists ? state.sensorData : [data, ...state.sensorData].slice(0, 100)
    };
  }),
  
  // System status
  systemStatuses: [],
  setSystemStatuses: (statuses) => set({ systemStatuses: statuses || [] }),
  updateSystemStatus: (status) => set((state) => ({
    systemStatuses: state.systemStatuses.map((s) =>
      s.component === status.component ? status : s
    )
  })),
  
  // Alerts
  alerts: [],
  unreadAlerts: 0,
  setAlerts: (alerts) => {
    const uniqueAlerts = Array.from(new Map((alerts || []).map(item => [item.id, item])).values());
    set({
      alerts: uniqueAlerts,
      unreadAlerts: uniqueAlerts.filter((a) => !a.read).length
    });
  },
  addAlert: (alert) => set((state) => {
    if (state.alerts.some(a => a.id === alert.id)) return state;
    return {
      alerts: [alert, ...state.alerts].slice(0, 50),
      unreadAlerts: state.unreadAlerts + 1
    };
  }),
  markAlertRead: (alertId) => set((state) => ({
    alerts: state.alerts.map((a) =>
      a.id === alertId ? { ...a, read: true } : a
    ),
    unreadAlerts: Math.max(0, state.unreadAlerts - 1)
  })),
  
  // Stats
  stats: {
    totalDetections: 0,
    crackDetections: 0,
    avgConfidence: 0,
    onlineComponents: 0,
    totalComponents: 4,
    recentAlerts: 0
  },
  setStats: (stats) => set((state) => ({ stats: stats || state.stats })),
  
  // UI state
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  // Connection status
  isConnected: false,
  setConnected: (connected) => set({ isConnected: connected }),
  
  // ESP32-CAM URL
  esp32CamUrl: '',
  setEsp32CamUrl: (url) => set({ esp32CamUrl: url }),
  
  // Loading states
  isLoading: true,
  setIsLoading: (loading) => set({ isLoading: loading })
}));
