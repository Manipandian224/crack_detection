'use client';

import { Card, CardContent } from '@/components/ui/card';
import { 
  Scan, 
  AlertTriangle, 
  Target, 
  Wifi,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { cn, safeNumber, formatPercentage } from '@/lib/utils';
import type { DashboardStats } from '@/types';

interface StatsCardsProps {
  stats: DashboardStats;
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down';
  trendValue?: string;
  color: 'green' | 'red' | 'blue' | 'purple';
}

function StatCard({ title, value, subtitle, icon, trend, trendValue, color }: StatCardProps) {
  const colorClasses = {
    green: 'from-green-500/20 to-green-500/5 border-green-500/20',
    red: 'from-red-500/20 to-red-500/5 border-red-500/20',
    blue: 'from-blue-500/20 to-blue-500/5 border-blue-500/20',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/20'
  };

  const iconColorClasses = {
    green: 'text-green-500',
    red: 'text-red-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500'
  };

  return (
    <Card className={cn(
      'bg-gradient-to-br border',
      colorClasses[color],
      'card-hover'
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <h3 className="text-2xl font-bold mt-1">{value}</h3>
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          </div>
          <div className={cn('p-2 rounded-lg bg-background/50', iconColorClasses[color])}>
            {icon}
          </div>
        </div>
        {trend && (
          <div className={cn(
            'flex items-center gap-1 mt-2 text-xs',
            trend === 'up' ? 'text-green-500' : 'text-red-500'
          )}>
            {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{trendValue}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StatsCards({ stats }: StatsCardsProps) {
  const defaultStats: DashboardStats = {
    totalDetections: 0,
    crackDetections: 0,
    avgConfidence: 0,
    onlineComponents: 0,
    totalComponents: 4,
    recentAlerts: 0
  };

  const displayStats = stats || defaultStats;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Detections"
        value={safeNumber(displayStats.totalDetections)}
        subtitle="All time scans"
        icon={<Scan className="w-5 h-5" />}
        color="blue"
        trend="up"
        trendValue="+12% this week"
      />
      <StatCard
        title="Cracks Found"
        value={safeNumber(displayStats.crackDetections)}
        subtitle="Detected anomalies"
        icon={<AlertTriangle className="w-5 h-5" />}
        color="red"
        trend="down"
        trendValue="-5% this week"
      />
      <StatCard
        title="Avg. Confidence"
        value={formatPercentage(displayStats.avgConfidence)}
        subtitle="Detection accuracy"
        icon={<Target className="w-5 h-5" />}
        color="green"
      />
      <StatCard
        title="System Status"
        value={`${safeNumber(displayStats.onlineComponents)}/${safeNumber(displayStats.totalComponents, 4)}`}
        subtitle="Components online"
        icon={<Wifi className="w-5 h-5" />}
        color="purple"
      />
    </div>
  );
}
