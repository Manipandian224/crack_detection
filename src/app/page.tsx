'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useAppStore } from '@/store';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';
import { LiveStreamCard } from '@/components/dashboard/live-stream-card';
import { DetectionResultCard } from '@/components/dashboard/detection-result-card';
import { SensorDataCard } from '@/components/dashboard/sensor-data-card';
import { SystemStatusCard } from '@/components/dashboard/system-status-card';
import { DetectionHistoryCard } from '@/components/dashboard/detection-history-card';
import { AnalyticsChart, SeverityPieChart } from '@/components/dashboard/analytics-chart';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { LatestImageCard } from '@/components/dashboard/latest-image-card';
import { HistoryView } from '@/components/dashboard/history-view';
import { AnalyticsView } from '@/components/dashboard/analytics-view';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { Camera, AlertTriangle, Scan, Activity } from 'lucide-react';
import { useSupabaseRealtime } from '@/hooks/use-supabase-realtime';
import { fetchLatestSensorData, fetchLatestStorageImage } from '@/lib/supabase-service';
import type { Detection } from '@/types';

export default function Dashboard() {
  const {
    currentView,
    detections,
    latestDetection,
    currentSensorData,
    systemStatuses,
    alerts,
    stats,
    setConnected,
    setDetections,
    addDetection,
    setSensorData,
    setCurrentSensorData,
    setSystemStatuses,
    setAlerts,
    addAlert,
    markAlertRead,
    setStats,
    sidebarOpen,
    setSidebarOpen,
    isLoading,
    setIsLoading
  } = useAppStore();

  const [isProcessing, setIsProcessing] = useState(false);
  const [roboflowResult, setRoboflowResult] = useState<Detection | null>(null);
  const [lastProcessedImage, setLastProcessedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Fetch initial static sensor data on mount
    async function loadInitialData() {
      const latestData = await fetchLatestSensorData();
      if (latestData) {
        console.log('Fetched initial Supabase data:', latestData);
        setCurrentSensorData(latestData);
      }
    }
    loadInitialData();
  }, [setCurrentSensorData]);

  useEffect(() => {
    // Initial loading state resolution
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [setIsLoading]);

  // Listen to live Supabase Realtime Database (sensor_readings)
  useSupabaseRealtime({
    onSensorData: (data) => {
      console.log('Supabase Realtime Output:', data);
      setCurrentSensorData(data);
    }
  });
  
  // Auto-poll for the latest image from Supabase Storage 'crack-images' bucket
  useEffect(() => {
    const pollLatestImage = async () => {
      const latestUrl = await fetchLatestStorageImage();
      if (latestUrl && latestUrl !== latestDetection?.imageUrl) {
        console.log('New image detected in storage bucket, updating stream...');
        // Create a dummy detection object for the stream UI if one doesn't exist
        const updatedDetection = latestDetection 
          ? { ...latestDetection, imageUrl: latestUrl }
          : { 
              id: 'latest-storage', 
              imageUrl: latestUrl, 
              result: 'Pending Analysis', 
              confidence: 0, 
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
        
        // Use setDetections to update the latest detection in store
        // (The store's setDetections takes an array and sets latestDetection to [0])
        setDetections([updatedDetection as Detection, ...detections.filter(d => d.id !== 'latest-storage')]);
      }
    };

    const interval = setInterval(pollLatestImage, 5000);
    return () => clearInterval(interval);
  }, [latestDetection, detections, setDetections]);

  const handleCaptureImage = async () => {
    const currentImageUrl = latestDetection?.imageUrl || '';

    // Guard: no image URL available yet (ESP32-CAM hasn't sent anything)
    if (!currentImageUrl) {
      return;
    }

    if (currentImageUrl === lastProcessedImage) {
      toast({
        title: '✋ Already Analyzed',
        description: 'Waiting for new image frame from ESP32-CAM.',
        variant: 'default'
      });
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch('/api/capture', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: currentImageUrl })
      });
      if (res.ok) {
        const data = await res.json();
        setRoboflowResult(data);
        setLastProcessedImage(currentImageUrl);
        addDetection(data as Detection);
        if (data.result === 'Crack Detected') {
          toast({
            title: '⚠️ Crack Detected!',
            description: `Confidence: ${(data.confidence * 100).toFixed(1)}%`,
            variant: 'destructive'
          });
        } else {
          toast({
            title: '📸 Image Analyzed',
            description: 'No cracks detected.',
          });
        }
      }
    } catch (error) {
      console.error('Capture failed:', error);
      toast({
        title: '❌ Capture Failed',
        description: 'Could not capture and process image.',
        variant: 'destructive'
      });
    }
    setIsProcessing(false);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Image = event.target?.result as string;
      
      setIsProcessing(true);
      try {
        const res = await fetch('/api/capture', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl: base64Image })
        });
        
        if (res.ok) {
          const data = await res.json();
          setRoboflowResult(data);
          setLastProcessedImage(base64Image);
          
          const detectionData = {
            ...data,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            imageUrl: base64Image
          };
          
          addDetection(detectionData as Detection);
          
          if (data.result === 'Crack Detected') {
            toast({
              title: '⚠️ Crack Detected!',
              description: `Confidence: ${(data.confidence * 100).toFixed(1)}%`,
              variant: 'destructive'
            });
          } else {
            toast({
              title: '📸 Image Analyzed',
              description: 'No cracks detected.',
            });
          }
        }
      } catch (error) {
        console.error('Upload failed:', error);
        toast({
          title: '❌ Upload Failed',
          description: 'Could not process uploaded image.',
          variant: 'destructive'
        });
      }
      setIsProcessing(false);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadReport = async () => {
    try {
      const res = await fetch('/api/report');
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `crack-detection-report-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast({
          title: '📥 Report Downloaded',
          description: 'Your report has been downloaded',
        });
      }
    } catch (error) {
      console.error('Download failed:', error);
      toast({
        title: '❌ Download Failed',
        description: 'Could not generate report',
        variant: 'destructive'
      });
    }
  };

  const handleRefresh = () => {
    // Soft refresh UI without reloading page (Dashboard is fully real-time)
    toast({
      title: '🔄 Synced',
      description: 'Dashboard is already real-time and up to date.',
    });
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-bold">Loading Dashboard...</h2>
          <p className="text-muted-foreground text-sm mt-2">Connecting to systems</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className={cn(
        'transition-all duration-300',
        sidebarOpen ? 'ml-0 lg:ml-64' : 'ml-0 lg:ml-16'
      )}>
        {/* Header */}
        <Header
          onCaptureImage={handleCaptureImage}
          onUploadClick={() => fileInputRef.current?.click()}
          onDownloadReport={handleDownloadReport}
          onRefresh={handleRefresh}
        />
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUploadImage} 
          accept="image/*" 
          className="hidden" 
        />

        {/* Content */}
        <main className="p-6">
          {currentView === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <StatsCards stats={stats} />

              {/* Main Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Live Stream & Detection */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <LiveStreamCard
                      streamUrl={latestDetection?.imageUrl || ''}
                      isOnline={latestDetection ? (Date.now() - new Date(latestDetection.createdAt).getTime() < 600000) : false}
                      onRefresh={handleCaptureImage}
                    />
                    <DetectionResultCard
                      detection={roboflowResult}
                      isProcessing={isProcessing}
                    />
                  </div>

                  {/* Charts Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <AnalyticsChart data={[]} type="area" />
                    <SeverityPieChart data={[]} />
                  </div>

                  {/* History */}
                  <DetectionHistoryCard detections={detections} />
                </div>

                {/* Right Column - Sensors, Status, Alerts */}
                <div className="space-y-6">
                  <SensorDataCard
                    data={currentSensorData}
                    thresholds={{
                      temperature: 50,
                      load: 50,
                      vibration: 10
                    }}
                  />
                  <SystemStatusCard statuses={systemStatuses} />
                  <LatestImageCard detection={latestDetection} />
                </div>


              </div>
            </div>
          )}

          {currentView === 'history' && <HistoryView />}
          {currentView === 'analytics' && <AnalyticsView />}
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 py-4 px-6 mt-auto">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>© 2024 CrackVision - AI-Powered Structural Monitoring</p>
            <p>Final Year Engineering Project</p>
          </div>
        </footer>
      </div>

      <Toaster />
    </div>
  );
}
