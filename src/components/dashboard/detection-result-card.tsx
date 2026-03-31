'use client';

import { useRef, useEffect } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, CheckCircle, Scan, Loader2, Image as ImageIcon } from 'lucide-react';
import { cn, formatPercentage, safeNumber } from '@/lib/utils';
import type { Detection } from '@/types';

interface DetectionResultCardProps {
  detection: Detection | null;
  isProcessing: boolean;
}

export function DetectionResultCard({ detection, isProcessing }: DetectionResultCardProps) {
  const hasCrack = detection?.result === 'Crack Detected';
  const confidence = detection?.confidence ?? 0;
  
  const imgWidth = detection?.imageWidth || 800;
  const imgHeight = detection?.imageHeight || 600;

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!detection?.imageUrl || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = detection.imageUrl;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      if (detection.predictions) {
        detection.predictions.forEach(box => {
          ctx.beginPath();
          ctx.lineWidth = Math.max(3, img.width * 0.005);
          ctx.strokeStyle = '#ef4444'; // Tailwind red-500
          
          const x = box.x - box.width / 2;
          const y = box.y - box.height / 2;
          
          ctx.rect(x, y, box.width, box.height);
          ctx.stroke();

          const safeBoxConf = safeNumber(box.confidence);
          const label = `${box.class} • ${(safeBoxConf * 100).toFixed(0)}%`;
          const fontSize = Math.max(14, img.width * 0.02);
          ctx.font = `bold ${fontSize}px sans-serif`;
          const textWidth = ctx.measureText(label).width;
          
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(x, y - (fontSize + 10), textWidth + 16, fontSize + 10);
          
          ctx.fillStyle = '#ffffff';
          ctx.fillText(label, x + 8, y - 8);
        });
      }
    };
  }, [detection]);

  return (
    <Card className="bg-card/60 backdrop-blur-xl border-white/10 shadow-xl overflow-hidden relative group">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-primary to-blue-500 opacity-50" />
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Scan className="w-5 h-5 text-primary" />
            </div>
            <CardTitle className="text-lg">YOLOv8 Model Result</CardTitle>
          </div>
          {detection && hasCrack && (
            <div className="flex gap-1 h-2">
               <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center aspect-[4/3] bg-black/40 rounded-xl border border-white/5 animate-pulse">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              <Scan className="w-6 h-6 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
            <p className="text-base font-medium mt-6">Analyzing with YOLOv8</p>
            <p className="text-xs text-muted-foreground mt-2 opacity-70">Applying inference model...</p>
          </div>
        ) : detection ? (
          <div className="space-y-5">
            {/* Canvas Preview Area respecting native aspect ratio */}
            <div className="relative w-full bg-black/90 rounded-xl overflow-hidden shadow-inner border border-white/5 group-hover:border-primary/20 transition-colors">
              <canvas 
                ref={canvasRef}
                className="w-full h-auto block"
              />

              {/* Result Status Overlay */}
              <div className="absolute top-3 right-3 shadow-lg z-10">
                <div className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10 shadow-lg text-sm font-semibold animate-in slide-in-from-top-2',
                  hasCrack ? 'bg-red-500/80 text-white' : 'bg-green-500/80 text-white'
                )}>
                  {hasCrack ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                  {hasCrack ? 'CRACK DETECTED' : 'CLEAR'}
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="p-3 bg-background/40 backdrop-blur-sm rounded-lg border border-white/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">Confidence</span>
                  <span className={cn(
                    'text-sm font-bold',
                    confidence >= 0.8 ? 'text-green-500' : confidence >= 0.5 ? 'text-yellow-500' : 'text-red-500'
                  )}>
                    {formatPercentage(confidence)}
                  </span>
                </div>
                <Progress
                  value={confidence * 100}
                  className={cn(
                    'h-1.5 bg-secondary/50',
                    hasCrack ? '[&>div]:bg-red-500' : '[&>div]:bg-green-500'
                  )}
                />
              </div>

              <div className="p-3 bg-background/40 backdrop-blur-sm rounded-lg border border-white/5">
                <div className="text-xs font-semibold text-muted-foreground tracking-wider uppercase mb-1">Detections & Severity</div>
                {hasCrack ? (
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">Found {detection.predictions?.length || 1} objects</span>
                    {detection.severity && (
                      <Badge
                        variant="destructive"
                        className={cn(
                          'w-max text-[10px] h-4',
                          detection.severity === 'critical' && 'bg-red-500',
                          detection.severity === 'high' && 'bg-orange-500',
                          detection.severity === 'medium' && 'bg-yellow-500 text-yellow-950',
                          detection.severity === 'low' && 'bg-green-500'
                        )}
                      >
                        {detection.severity.toUpperCase()}
                      </Badge>
                    )}
                  </div>
                ) : (
                  <span className="text-sm font-medium text-green-500">Zero Detections</span>
                )}
              </div>
            </div>

            {/* Timestamp */}
            <div className="text-[10px] text-muted-foreground/60 text-center font-medium uppercase tracking-wider">
              Last Analysis: {new Date(detection.createdAt).toLocaleString()}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center aspect-[4/3] bg-black/20 rounded-xl border border-dashed border-white/10 text-muted-foreground transition-colors hover:bg-black/30 hover:border-white/20">
            <div className="p-4 bg-muted/20 rounded-full mb-3">
              <ImageIcon className="w-8 h-8 opacity-40" />
            </div>
            <p className="text-sm font-medium">No Image Analyzed</p>
            <p className="text-xs mt-1 opacity-60">Click &quot;Capture Image Now&quot; to begin</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
