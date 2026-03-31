import { Server } from 'socket.io';
import { initializeApp } from 'firebase/app';
import { 
  getDatabase, 
  ref, 
  onValue, 
  set, 
  push,
  update,
  query,
  orderByChild,
  limitToLast
} from 'firebase/database';

const PORT = 3003;

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAdT0w9Q8TCg3rUGRLTdWBkekL6X0_rEAc",
  authDomain: "crackdetection-7be60.firebaseapp.com",
  databaseURL: "https://crackdetection-7be60-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "crackdetection-7be60",
  storageBucket: "crackdetection-7be60.firebasestorage.app",
  messagingSenderId: "976188169248",
  appId: "1:976188169248:web:48f3c21d494a40c7a8f045",
  measurementId: "G-ZL11V08MMG"
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const database = getDatabase(firebaseApp);

// Create Socket.IO server
const io = new Server(PORT, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

console.log(`🔌 WebSocket server running on port ${PORT}`);
console.log(`🔥 Connected to Firebase Realtime Database`);

// Store connected clients
const clients = new Set();

// ==================== FIREBASE REFERENCES ====================
const latestDetectionRef = ref(database, 'latestDetection');
const currentSensorRef = ref(database, 'currentSensor');
const systemStatusRef = ref(database, 'systemStatus');
const alertsRef = query(ref(database, 'alerts'), orderByChild('createdAt'), limitToLast(50));

// ==================== LISTEN TO FIREBASE CHANGES ====================

// Listen for new detections
onValue(latestDetectionRef, (snapshot) => {
  if (snapshot.exists()) {
    const detection = snapshot.val();
    console.log('📡 Broadcasting detection:', detection.id);
    io.emit('detection', detection);
    
    // Create alert if crack detected
    if (detection.result === 'Crack Detected') {
      const alertData = {
        type: 'crack_detected',
        severity: detection.severity || 'medium',
        message: `Crack detected with ${(detection.confidence * 100).toFixed(1)}% confidence`,
        read: false,
        resolved: false,
        detectionId: detection.id,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      const newAlertRef = push(ref(database, 'alerts'));
      set(newAlertRef, { ...alertData, id: newAlertRef.key });
      
      io.emit('alert', { ...alertData, id: newAlertRef.key });
    }
  }
});

// Listen for sensor data updates
onValue(currentSensorRef, (snapshot) => {
  if (snapshot.exists()) {
    const sensorData = snapshot.val();
    console.log('📡 Broadcasting sensor data');
    io.emit('sensor', sensorData);
  }
});

// Listen for system status updates
onValue(systemStatusRef, (snapshot) => {
  if (snapshot.exists()) {
    const statuses = Object.values(snapshot.val());
    console.log('📡 Broadcasting system status');
    io.emit('status', statuses);
  }
});

// ==================== SOCKET CONNECTION ====================

io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);
  clients.add(socket);

  // Send welcome message
  socket.emit('connected', { message: 'Connected to CrackVision WebSocket' });

  // Send current system status
  onValue(systemStatusRef, (snapshot) => {
    if (snapshot.exists()) {
      socket.emit('status', Object.values(snapshot.val()));
    }
  }, { onlyOnce: true });

  // Handle detection requests
  socket.on('request-detection', async () => {
    console.log('📸 Detection requested');
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const hasCrack = Math.random() > 0.7;
    const confidence = 0.75 + Math.random() * 0.2;
    const timestamp = Date.now();
    
    const detection = {
      imageUrl: `https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&t=${timestamp}`,
      result: hasCrack ? 'Crack Detected' : 'No Crack',
      confidence,
      crackType: hasCrack ? ['Longitudinal', 'Transverse', 'Diagonal'][Math.floor(Math.random() * 3)] : null,
      severity: hasCrack ? ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] : null,
      processed: true,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    
    // Save to Firebase
    const newDetectionRef = push(ref(database, 'detections'));
    const detectionWithId = { ...detection, id: newDetectionRef.key };
    await set(newDetectionRef, detectionWithId);
    await set(latestDetectionRef, detectionWithId);
    
    socket.emit('detection', detectionWithId);
  });

  // Handle ESP32-CAM image upload
  socket.on('esp32-image', async (data: { imageBase64: string }) => {
    console.log('📷 ESP32-CAM image received');
    
    // In production, you would:
    // 1. Upload image to Firebase Storage
    // 2. Get the download URL
    // 3. Send to Roboflow for AI detection
    // 4. Save result to Firebase Realtime Database
    
    // For demo, simulate detection
    const hasCrack = Math.random() > 0.7;
    const confidence = 0.75 + Math.random() * 0.2;
    const timestamp = Date.now();
    
    const detection = {
      imageUrl: `data:image/jpeg;base64,${data.imageBase64.substring(0, 50)}...`, // Truncated for log
      result: hasCrack ? 'Crack Detected' : 'No Crack',
      confidence,
      crackType: hasCrack ? 'Transverse' : null,
      severity: hasCrack ? 'medium' : null,
      processed: true,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    
    const newDetectionRef = push(ref(database, 'detections'));
    const detectionWithId = { ...detection, id: newDetectionRef.key };
    await set(newDetectionRef, detectionWithId);
    await set(latestDetectionRef, detectionWithId);
  });

  // Handle Arduino sensor data
  socket.on('arduino-sensor', async (data: { 
    temperature: number; 
    humidity: number; 
    vibration: number; 
    strain: number;
  }) => {
    console.log('🌡️ Arduino sensor data received:', data);
    
    const timestamp = Date.now();
    const sensorData = {
      ...data,
      createdAt: timestamp
    };
    
    // Save to Firebase
    const newSensorRef = push(ref(database, 'sensorData'));
    await set(newSensorRef, { ...sensorData, id: newSensorRef.key });
    await set(currentSensorRef, { ...sensorData, id: newSensorRef.key });
    
    // Check thresholds and create alerts
    if (data.temperature > 50) {
      const alertData = {
        type: 'sensor_anomaly',
        severity: 'high',
        message: `High temperature detected: ${data.temperature.toFixed(1)}°C`,
        read: false,
        resolved: false,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      const newAlertRef = push(ref(database, 'alerts'));
      await set(newAlertRef, { ...alertData, id: newAlertRef.key });
      io.emit('alert', { ...alertData, id: newAlertRef.key });
    }
    
    if (data.vibration > 100) {
      const alertData = {
        type: 'sensor_anomaly',
        severity: 'medium',
        message: `High vibration detected: ${data.vibration.toFixed(1)} Hz`,
        read: false,
        resolved: false,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      const newAlertRef = push(ref(database, 'alerts'));
      await set(newAlertRef, { ...alertData, id: newAlertRef.key });
      io.emit('alert', { ...alertData, id: newAlertRef.key });
    }
  });

  // Handle system status updates from ESP32/Arduino
  socket.on('device-status', async (data: { 
    device: 'esp32-cam' | 'arduino'; 
    status: 'online' | 'offline' | 'warning';
    message?: string;
  }) => {
    console.log(`📡 Device status update: ${data.device} - ${data.status}`);
    
    const timestamp = Date.now();
    const statusData = {
      id: data.device,
      component: data.device,
      status: data.status,
      lastPing: timestamp,
      message: data.message || '',
      updatedAt: timestamp
    };
    
    await set(ref(database, `systemStatus/${data.device}`), statusData);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
    clients.delete(socket);
  });
});

// ==================== SIMULATION (For Demo) ====================

// Simulate sensor data updates every 3 seconds
setInterval(async () => {
  const timestamp = Date.now();
  const sensorData = {
    temperature: 25 + Math.random() * 10,
    humidity: 40 + Math.random() * 20,
    vibration: 20 + Math.random() * 30,
    strain: 100 + Math.random() * 200,
    createdAt: timestamp
  };
  
  const newSensorRef = push(ref(database, 'sensorData'));
  await set(newSensorRef, { ...sensorData, id: newSensorRef.key });
  await set(currentSensorRef, { ...sensorData, id: newSensorRef.key });
}, 3000);

// Update system status every 5 seconds
setInterval(async () => {
  const timestamp = Date.now();
  const statuses = ['esp32-cam', 'arduino', 'roboflow', 'database'];
  
  for (const component of statuses) {
    let status = 'online';
    if (component === 'esp32-cam' || component === 'arduino') {
      status = Math.random() > 0.1 ? 'online' : 'warning';
    }
    
    await set(ref(database, `systemStatus/${component}`), {
      id: component,
      component,
      status,
      lastPing: timestamp,
      updatedAt: timestamp
    });
  }
}, 5000);

// Simulate random detections for demo
setInterval(async () => {
  if (Math.random() > 0.8) { // 20% chance every 10 seconds
    const hasCrack = Math.random() > 0.6;
    const confidence = 0.7 + Math.random() * 0.25;
    const timestamp = Date.now();
    
    const detection = {
      imageUrl: `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&t=${timestamp}`,
      result: hasCrack ? 'Crack Detected' : 'No Crack',
      confidence,
      crackType: hasCrack ? 'Longitudinal' : null,
      severity: hasCrack ? ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] : null,
      processed: true,
      createdAt: timestamp,
      updatedAt: timestamp
    };
    
    const newDetectionRef = push(ref(database, 'detections'));
    const detectionWithId = { ...detection, id: newDetectionRef.key };
    await set(newDetectionRef, detectionWithId);
    await set(latestDetectionRef, detectionWithId);
    
    console.log('🔍 Auto-detection:', detectionWithId.result);
  }
}, 10000);

console.log('🚀 CrackVision WebSocket Service Started');
console.log('📡 Real-time updates enabled');
console.log('🔥 Firebase Realtime Database connected');
