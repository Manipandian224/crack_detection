'use client';

import { useAppStore } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Download,
  Calendar,
  Activity,
  PieChart as PieChartIcon,
  LineChartIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useMemo } from 'react';

const COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444'];
const COLORS_MAP: Record<string, string> = {
  'Low': '#22c55e',
  'Medium': '#eab308',
  'High': '#f97316',
  'Critical': '#ef4444'
};

export function AnalyticsView() {
  const { detections, stats } = useAppStore();
  const [timeRange, setTimeRange] = useState('week');

  const chartData = useMemo(() => {
    if (detections.length === 0) return [];
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = timeRange === 'week' 
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => ({ day: d, detections: 0, cracks: 0, sumConf: 0, avgConfidence: 0 }))
      : ['Week 1', 'Week 2', 'Week 3', 'Week 4'].map(w => ({ week: w, detections: 0, cracks: 0, sumConf: 0, avgConfidence: 0 }));

    detections.forEach(d => {
      const date = new Date(d.createdAt);
      if (timeRange === 'week') {
        const dayStr = days[date.getDay()];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const target = result.find((r: any) => r.day === dayStr) as any;
        if (target) {
          target.detections++;
          if (d.result === 'Crack Detected') target.cracks++;
          target.sumConf += d.confidence;
        }
      } else {
        const week = Math.ceil(date.getDate() / 7);
        const weekStr = `Week ${week > 4 ? 4 : week}`;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const target = result.find((r: any) => r.week === weekStr) as any;
        if (target) {
          target.detections++;
          if (d.result === 'Crack Detected') target.cracks++;
          target.sumConf += d.confidence;
        }
      }
    });

    result.forEach((r: any) => {
      if (r.detections > 0) {
        r.avgConfidence = (r.sumConf / r.detections) * 100;
      }
    });

    return result;
  }, [detections, timeRange]);

  const severityDistribution = useMemo(() => {
    if (detections.length === 0) return [];
    const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    detections.forEach(d => {
      if (d.result === 'Crack Detected') {
         const sev = d.severity || 'medium';
         if (sev === 'low') counts.Low++;
         else if (sev === 'medium') counts.Medium++;
         else if (sev === 'high') counts.High++;
         else if (sev === 'critical') counts.Critical++;
      }
    });
    return [
      { name: 'Low', value: counts.Low },
      { name: 'Medium', value: counts.Medium },
      { name: 'High', value: counts.High },
      { name: 'Critical', value: counts.Critical }
    ].filter(i => i.value > 0);
  }, [detections]);

  const hourlyDistribution = useMemo(() => {
    const buckets = [
      { hour: '00-04', count: 0 },
      { hour: '04-08', count: 0 },
      { hour: '08-12', count: 0 },
      { hour: '12-16', count: 0 },
      { hour: '16-20', count: 0 },
      { hour: '20-24', count: 0 },
    ];
    detections.forEach(d => {
      const h = new Date(d.createdAt).getHours();
      const index = Math.floor(h / 4);
      if (index >= 0 && index < 6) buckets[index].count++;
    });
    return buckets;
  }, [detections]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">Comprehensive analysis of crack detection data</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500/20 to-green-500/5 border-green-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Detections</p>
                <h3 className="text-3xl font-bold mt-1">{stats.totalDetections || 0}</h3>
                <div className="flex items-center gap-1 mt-1 text-green-500 text-xs">
                  <TrendingUp className="w-3 h-3" />
                  <span>Real-time count</span>
                </div>
              </div>
              <Activity className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/20 to-red-500/5 border-red-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Cracks Found</p>
                <h3 className="text-3xl font-bold mt-1">{stats.crackDetections || 0}</h3>
                <div className="flex items-center gap-1 mt-1 text-red-500 text-xs">
                  <TrendingDown className="w-3 h-3" />
                  <span>Real-time anomalies</span>
                </div>
              </div>
              <BarChart3 className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/20 to-blue-500/5 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Confidence</p>
                <h3 className="text-3xl font-bold mt-1">{(stats.avgConfidence * 100 || 0).toFixed(1)}%</h3>
                <div className="flex items-center gap-1 mt-1 text-blue-500 text-xs">
                  <TrendingUp className="w-3 h-3" />
                  <span>Detection accuracy</span>
                </div>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Detection Rate</p>
                <h3 className="text-3xl font-bold mt-1">{(stats.totalDetections > 0 ? (stats.crackDetections / stats.totalDetections) * 100 : 0).toFixed(1)}%</h3>
                <div className="flex items-center gap-1 mt-1 text-purple-500 text-xs">
                  <Activity className="w-3 h-3" />
                  <span>Crack frequency</span>
                </div>
              </div>
              <PieChartIcon className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detection Trend */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LineChartIcon className="w-5 h-5 text-primary" />
              Detection Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorDetections2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorCracks2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey={timeRange === 'week' ? 'day' : 'week'} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="detections" stroke="#22c55e" fillOpacity={1} fill="url(#colorDetections2)" name="Total Detections" />
                  <Area type="monotone" dataKey="cracks" stroke="#ef4444" fillOpacity={1} fill="url(#colorCracks2)" name="Cracks Found" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Severity Distribution */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PieChartIcon className="w-5 h-5 text-primary" />
              Severity Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {severityDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS_MAP[entry.name] || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {severityDistribution.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS_MAP[entry.name] || COLORS[index] }} />
                  <span className="text-sm text-muted-foreground">{entry.name}: {entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Hourly Distribution */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="w-5 h-5 text-primary" />
              Hourly Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlyDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(142, 76%, 36%)" radius={[4, 4, 0, 0]} name="Detections" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Confidence Trend */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="w-5 h-5 text-primary" />
              Confidence Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey={timeRange === 'week' ? 'day' : 'week'} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis domain={[80, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => [`${value}%`, 'Confidence']}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="avgConfidence"
                    stroke="hsl(199, 89%, 48%)"
                    strokeWidth={3}
                    dot={{ fill: 'hsl(199, 89%, 48%)', strokeWidth: 2, r: 4 }}
                    name="Avg Confidence (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
