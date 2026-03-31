'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ImageOff, Download, ExternalLink, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Detection } from '@/types';

interface LatestImageCardProps {
  detection: Detection | null;
  onDownload?: () => void;
  onViewFull?: () => void;
}

export function LatestImageCard({ detection, onDownload, onViewFull }: LatestImageCardProps) {
  return (
    <Card className="bg-card border-white/10 card-hover">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <ExternalLink className="w-5 h-5 text-primary" />
            Latest Captured Image
          </CardTitle>
          {detection && (
            <Badge
              variant={detection.result === 'Crack Detected' ? 'destructive' : 'default'}
              className={cn(
                'text-xs',
                detection.result === 'Crack Detected' 
                  ? 'bg-red-500/20 text-red-400' 
                  : 'bg-green-500/20 text-green-400'
              )}
            >
              {detection.result}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {detection?.imageUrl ? (
          <div className="space-y-3">
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden group">
              <img
                src={detection.imageUrl}
                alt="Latest detection"
                className="w-full h-full object-cover"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-2 right-2 flex gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 bg-black/50 hover:bg-black/70"
                    onClick={onViewFull}
                  >
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              {/* Confidence overlay */}
              <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                {(detection.confidence * 100).toFixed(1)}% confidence
              </div>
            </div>
            
            {/* Image info */}
            <div className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                {new Date(detection.createdAt).toLocaleString()}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-xs"
                onClick={onDownload}
              >
                <Download className="w-3 h-3" />
                Download
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <ImageOff className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-sm">No image captured</p>
            <p className="text-xs mt-1">Capture an image to see results</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
