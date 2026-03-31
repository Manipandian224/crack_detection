'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, ExternalLink, Eye } from 'lucide-react';
import { cn, formatPercentage } from '@/lib/utils';
import type { Detection } from '@/types';

interface DetectionHistoryCardProps {
  detections: Detection[];
  onViewDetails?: (detection: Detection) => void;
}

export function DetectionHistoryCard({ detections, onViewDetails }: DetectionHistoryCardProps) {
  return (
    <Card className="bg-card border-white/10 card-hover">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="w-5 h-5 text-primary" />
            Detection History
          </CardTitle>
          <Badge variant="outline">
            {detections.length} records
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {detections.length > 0 ? (
          <ScrollArea className="h-64">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs">Time</TableHead>
                  <TableHead className="text-xs">Result</TableHead>
                  <TableHead className="text-xs">Confidence</TableHead>
                  <TableHead className="text-xs">Severity</TableHead>
                  <TableHead className="text-xs text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detections.map((detection, index) => (
                  <TableRow key={`${detection.id}-${index}`} className="hover:bg-accent/50">
                    <TableCell className="text-xs">
                      {new Date(detection.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={detection.result === 'Crack Detected' ? 'destructive' : 'default'}
                        className={cn(
                          'text-xs',
                          detection.result === 'Crack Detected' 
                            ? 'bg-red-500/20 text-red-400 border-red-500/30' 
                            : 'bg-green-500/20 text-green-400 border-green-500/30'
                        )}
                      >
                        {detection.result}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {formatPercentage(detection.confidence)}
                    </TableCell>
                    <TableCell>
                      {detection.severity ? (
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-xs',
                            detection.severity === 'critical' && 'border-red-500 text-red-400',
                            detection.severity === 'high' && 'border-orange-500 text-orange-400',
                            detection.severity === 'medium' && 'border-yellow-500 text-yellow-400',
                            detection.severity === 'low' && 'border-green-500 text-green-400'
                          )}
                        >
                          {detection.severity}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => onViewDetails?.(detection)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          asChild
                        >
                          <a href={detection.imageUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <History className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-sm">No detection history</p>
            <p className="text-xs mt-1">Records will appear here</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
