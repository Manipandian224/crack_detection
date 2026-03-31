'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Thermometer, 
  Droplets, 
  Scale,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';
import { cn, safeNumber } from '@/lib/utils';
import type { SensorData } from '@/types';

interface SensorDataCardProps {
  data: SensorData | null;
  thresholds?: {
    temperature: number;
    load: number;
    vibration: number;
  };
}

interface SensorMetricProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  unit: string;
  threshold: number;
  color: 'red' | 'blue' | 'orange' | 'purple';
  trend?: 'up' | 'down' | 'stable';
}

function SensorMetric({ icon, label, value, unit, threshold, color, trend }: SensorMetricProps) {
  const safeVal = safeNumber(value);
  const safeThresh = safeNumber(threshold, 1);
  const percentage = Math.min((safeVal / safeThresh) * 100, 100);
  const isWarning = safeVal >= safeThresh * 0.8;
  const isCritical = safeVal >= safeThresh;

  const colorClasses = {
    red: {
      bg: 'bg-red-500/10 text-red-500',
      gradient: 'from-red-500 to-red-600',
      border: 'border-red-500/20 hover:border-red-500/40'
    },
    blue: {
      bg: 'bg-blue-500/10 text-blue-500',
      gradient: 'from-blue-500 to-blue-600',
      border: 'border-blue-500/20 hover:border-blue-500/40'
    },
    orange: {
      bg: 'bg-orange-500/10 text-orange-500',
      gradient: 'from-orange-500 to-orange-600',
      border: 'border-orange-500/20 hover:border-orange-500/40'
    },
    purple: {
      bg: 'bg-purple-500/10 text-purple-500',
      gradient: 'from-purple-500 to-purple-600',
      border: 'border-purple-500/20 hover:border-purple-500/40'
    }
  };

  return (
    <div className={cn(
      'p-4 rounded-xl border bg-card/50 backdrop-blur-sm transition-all duration-300 shadow-sm hover:shadow-md group relative overflow-hidden',
      isCritical ? 'border-red-500/50 bg-red-500/5' : 
      isWarning ? 'border-yellow-500/50 bg-yellow-500/5' : 
      colorClasses[color].border
    )}>
      {isCritical && <div className="absolute inset-0 bg-red-500/10 animate-pulse pointer-events-none" />}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={cn('p-2 rounded-lg transition-transform group-hover:scale-110', colorClasses[color].bg)}>
            {icon}
          </div>
          <span className="text-sm font-medium text-foreground">{label}</span>
        </div>
        {trend && (
          <div className={cn(
            'p-1 bg-background/50 rounded-full',
            trend === 'up' && 'text-red-500',
            trend === 'down' && 'text-green-500',
            trend === 'stable' && 'text-muted-foreground'
          )}>
            {trend === 'up' && <TrendingUp className="w-3.5 h-3.5" />}
            {trend === 'down' && <TrendingDown className="w-3.5 h-3.5" />}
            {trend === 'stable' && <Minus className="w-3.5 h-3.5" />}
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-1.5 mb-3 px-1">
        <span className={cn(
          'text-2xl sm:text-3xl font-bold tracking-tight transition-colors',
          isCritical ? 'text-red-500' : isWarning ? 'text-yellow-500' : 'text-foreground'
        )}>
          {safeVal.toFixed(1)}
        </span>
        <span className="text-sm text-muted-foreground font-medium">{unit}</span>
      </div>
      <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
        <div 
          className={cn('h-full w-full bg-gradient-to-r transition-all duration-1000 ease-out', colorClasses[color].gradient)}
          style={{ transform: `translateX(-${100 - percentage}%)` }}
        />
      </div>
    </div>
  );
}

export function SensorDataCard({ data, thresholds }: SensorDataCardProps) {
  const defaultThresholds = {
    temperature: 50,
    load: 50,
    vibration: 10
  };
  const actualThresholds = thresholds || defaultThresholds;

  let overallStatus: 'Normal' | 'Warning' | 'Alert' = 'Normal';
  let badgeClasses = 'border-green-500/30 text-green-500 bg-green-500/10';
  
  if (data) {
    const sLoad = safeNumber(data.load);
    const sVib = safeNumber(data.vibrationMagnitude);
    const sTemp = safeNumber(data.temperature);
    
    const isLoadAlert = sLoad >= actualThresholds.load;
    const isVibAlert = sVib >= actualThresholds.vibration;
    const isTempAlert = sTemp >= actualThresholds.temperature;
    
    const isLoadWarn = sLoad >= actualThresholds.load * 0.8;
    const isVibWarn = sVib >= actualThresholds.vibration * 0.8;
    const isTempWarn = sTemp >= actualThresholds.temperature * 0.8;
    
    if (isLoadAlert || isTempAlert || isVibAlert) {
      overallStatus = 'Alert';
      badgeClasses = 'border-red-500/50 text-red-500 bg-red-500/10 animate-pulse';
    } else if (isLoadWarn || isTempWarn || isVibWarn) {
      overallStatus = 'Warning';
      badgeClasses = 'border-yellow-500/50 text-yellow-500 bg-yellow-500/10';
    }
  }

  return (
    <Card className="bg-card/60 backdrop-blur-xl border-white/10 shadow-xl overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-primary to-purple-500 opacity-50" />
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <CardTitle className="text-lg">Telemetry Data</CardTitle>
            <Badge variant="outline" className={cn("ml-2 font-medium duration-300", badgeClasses)}>
              {overallStatus}
            </Badge>
          </div>
          {data ? (
            <span className="text-xs font-medium text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md">
              Updated: {new Date(data.createdAt).toLocaleTimeString()}
            </span>
          ) : (
            <span className="text-xs font-medium text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md">
              Waiting...
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {data ? (
          <div className="grid grid-cols-2 gap-4">
            <SensorMetric
              icon={<Thermometer className="w-5 h-5" />}
              label="Temperature"
              value={data.temperature}
              unit="°C"
              threshold={actualThresholds.temperature}
              color="red"
              trend="stable"
            />
            <SensorMetric
              icon={<Droplets className="w-5 h-5" />}
              label="Humidity"
              value={data.humidity}
              unit="%"
              threshold={100}
              color="blue"
              trend="stable"
            />
            <SensorMetric
              icon={<Scale className="w-5 h-5" />}
              label="Load Cell"
              value={data.load}
              unit="kg"
              threshold={actualThresholds.load}
              color="orange"
              trend="up"
            />
            <SensorMetric
              icon={<Activity className="w-5 h-5" />}
              label="Vibration"
              value={data.vibrationMagnitude}
              unit="g"
              threshold={actualThresholds.vibration}
              color="purple"
              trend="down"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <div className="relative mb-4">
              <Activity className="w-12 h-12 opacity-20" />
              <div className="absolute inset-0 animate-ping opacity-20"><Activity className="w-12 h-12" /></div>
            </div>
            <p className="text-sm font-medium">Connecting to sensors...</p>
            <p className="text-xs mt-1 opacity-70">Awaiting Arduino data stream</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
