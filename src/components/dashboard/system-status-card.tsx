'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Camera, 
  Cpu, 
  Brain, 
  Database,
  CheckCircle2,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SystemStatus } from '@/types';

interface SystemStatusCardProps {
  statuses: SystemStatus[];
}

const componentIcons = {
  'esp32-cam': Camera,
  'arduino': Cpu,
  'yolov8': Brain,
  'database': Database
};

const componentLabels = {
  'esp32-cam': 'ESP32-CAM',
  'arduino': 'Arduino',
  'yolov8': 'YOLOv8 AI',
  'database': 'Database'
};

export function SystemStatusCard({ statuses }: SystemStatusCardProps) {
  const defaultStatuses: SystemStatus[] = [
    { id: '1', component: 'esp32-cam', status: 'offline', lastPing: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: '2', component: 'arduino', status: 'offline', lastPing: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: '3', component: 'yolov8', status: 'online', lastPing: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: '4', component: 'database', status: 'online', lastPing: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ];

  const displayStatuses = statuses.length > 0 ? statuses : defaultStatuses;
  const onlineCount = displayStatuses.filter(s => s.status === 'online').length;

  return (
    <Card className="bg-card border-white/10 card-hover">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="w-5 h-5 text-primary" />
            System Status
          </CardTitle>
          <Badge variant="outline" className="gap-1">
            <span className="text-green-500">{onlineCount}</span>
            <span className="text-muted-foreground">/</span>
            <span>{displayStatuses.length}</span>
            <span className="text-muted-foreground text-xs">online</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {displayStatuses.map((status, index) => {
            const Icon = componentIcons[status.component];
            const label = componentLabels[status.component];
            
            return (
              <div
                key={status.id || status.component || index}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg',
                  status.status === 'online' && 'bg-green-500/10',
                  status.status === 'warning' && 'bg-yellow-500/10',
                  status.status === 'offline' && 'bg-red-500/10'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'p-2 rounded-lg',
                    status.status === 'online' && 'bg-green-500/20',
                    status.status === 'warning' && 'bg-yellow-500/20',
                    status.status === 'offline' && 'bg-red-500/20'
                  )}>
                    <Icon className={cn(
                      'w-4 h-4',
                      status.status === 'online' && 'text-green-500',
                      status.status === 'warning' && 'text-yellow-500',
                      status.status === 'offline' && 'text-red-500'
                    )} />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{label}</p>
                    <p className="text-xs text-muted-foreground">
                      Last ping: {new Date(status.lastPing).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {status.status === 'online' && (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                        Online
                      </Badge>
                    </>
                  )}
                  {status.status === 'warning' && (
                    <>
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                        Warning
                      </Badge>
                    </>
                  )}
                  {status.status === 'offline' && (
                    <>
                      <XCircle className="w-4 h-4 text-red-500" />
                      <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                        Offline
                      </Badge>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
