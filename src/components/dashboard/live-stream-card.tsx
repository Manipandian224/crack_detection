'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Video, VideoOff, Maximize2, RefreshCw, Camera, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface LiveStreamCardProps {
  streamUrl: string;
  isOnline: boolean;
  onRefresh?: () => void;
  onCapture?: () => void;
  isCapturing?: boolean;
}

export function LiveStreamCard({ streamUrl, isOnline, onRefresh, onCapture, isCapturing }: LiveStreamCardProps) {
  const ESP32_STREAM_URL = process.env.NEXT_PUBLIC_ESP32_STREAM_URL || '';
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    onRefresh?.();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  return (
    <Card className="bg-card/60 backdrop-blur-xl border-white/10 shadow-xl overflow-hidden relative group">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-primary to-purple-500 opacity-50" />
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Video className="w-5 h-5 text-primary" />
            </div>
            <CardTitle className="text-lg">ESP32-CAM Live Stream</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={isOnline || Boolean(ESP32_STREAM_URL) ? 'default' : 'destructive'}
              className={cn(
                'gap-1.5 px-3 py-1 shadow-sm transition-colors',
                (isOnline || Boolean(ESP32_STREAM_URL)) ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/30' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
              )}
            >
              <div className={cn(
                'w-2 h-2 rounded-full',
                (isOnline || Boolean(ESP32_STREAM_URL)) ? 'bg-green-500 animate-pulse' : 'bg-red-500'
              )} />
              {(isOnline || Boolean(ESP32_STREAM_URL)) ? 'Live' : 'Offline'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video bg-black/90 rounded-xl overflow-hidden shadow-inner border border-white/5">
          {streamUrl || ESP32_STREAM_URL ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                key={streamUrl || ESP32_STREAM_URL}
                src={streamUrl || ESP32_STREAM_URL}
                alt="ESP32-CAM Stream"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Overlay button removed */}

              {/* Edge controls */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <div className="absolute inset-0 z-10">
                <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-10 w-10 rounded-full bg-black/40 hover:bg-black/80 backdrop-blur-sm border border-white/10"
                    onClick={handleRefresh}
                  >
                    <RefreshCw className={cn('w-4 h-4 text-white', isRefreshing && 'animate-spin')} />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-10 w-10 rounded-full bg-black/40 hover:bg-black/80 backdrop-blur-sm border border-white/10"
                    onClick={() => setIsFullscreen(!isFullscreen)}
                  >
                    <Maximize2 className="w-4 h-4 text-white" />
                  </Button>
                </div>
              </div>
              {/* Live indicator pip */}
              <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded shadow-lg animate-fade-in z-10 backdrop-blur-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                REC
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground/60">
              <div className="relative mb-4">
                <VideoOff className="w-16 h-16 opacity-50" />
                <div className="absolute inset-0 animate-pulse opacity-20"><VideoOff className="w-16 h-16" /></div>
              </div>
              <p className="text-base font-medium">Stream Unavailable</p>
              <p className="text-sm mt-1 opacity-70">Check ESP32-CAM connection or power</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
