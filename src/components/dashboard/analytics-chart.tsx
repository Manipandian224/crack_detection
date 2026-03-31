'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Cell
} from 'recharts';
import { BarChart3, TrendingUp, PieChartIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChartData {
  date: string;
  detections: number;
  cracks: number;
}

interface AnalyticsChartProps {
  data: ChartData[];
  type?: 'line' | 'area' | 'bar';
}

const COLORS = {
  primary: 'hsl(142, 76%, 36%)',
  secondary: 'hsl(0, 84%, 60%)',
  tertiary: 'hsl(38, 92%, 50%)',
  quaternary: 'hsl(199, 89%, 48%)'
};

export function AnalyticsChart({ data, type = 'area' }: AnalyticsChartProps) {
  const defaultData: ChartData[] = [
    { date: 'Mon', detections: 24, cracks: 4 },
    { date: 'Tue', detections: 32, cracks: 7 },
    { date: 'Wed', detections: 28, cracks: 5 },
    { date: 'Thu', detections: 45, cracks: 12 },
    { date: 'Fri', detections: 38, cracks: 8 },
    { date: 'Sat', detections: 22, cracks: 3 },
    { date: 'Sun', detections: 18, cracks: 2 },
  ];

  const chartData = data.length > 0 ? data : defaultData;

  return (
    <Card className="bg-card border-white/10 card-hover">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="w-5 h-5 text-primary" />
            Detection Frequency
          </CardTitle>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-muted-foreground">Total</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-muted-foreground">Cracks</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            {type === 'area' ? (
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorDetections" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCracks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="detections" 
                  stroke={COLORS.primary}
                  fillOpacity={1} 
                  fill="url(#colorDetections)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="cracks" 
                  stroke={COLORS.secondary}
                  fillOpacity={1} 
                  fill="url(#colorCracks)" 
                />
              </AreaChart>
            ) : type === 'bar' ? (
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="detections" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                <Bar dataKey="cracks" fill={COLORS.secondary} radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="detections" 
                  stroke={COLORS.primary}
                  strokeWidth={2}
                  dot={{ fill: COLORS.primary, strokeWidth: 2 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="cracks" 
                  stroke={COLORS.secondary}
                  strokeWidth={2}
                  dot={{ fill: COLORS.secondary, strokeWidth: 2 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

interface SeverityPieChartProps {
  data: { name: string; value: number }[];
}

export function SeverityPieChart({ data }: SeverityPieChartProps) {
  const defaultData = [
    { name: 'Low', value: 35 },
    { name: 'Medium', value: 30 },
    { name: 'High', value: 25 },
    { name: 'Critical', value: 10 },
  ];

  const pieData = data.length > 0 ? data : defaultData;

  const COLORS_MAP = [
    'hsl(142, 76%, 46%)',  // green
    'hsl(38, 92%, 50%)',   // yellow
    'hsl(25, 95%, 53%)',   // orange
    'hsl(0, 84%, 60%)',    // red
  ];

  return (
    <Card className="bg-card border-white/10 card-hover">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <PieChartIcon className="w-5 h-5 text-primary" />
          Severity Distribution
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_MAP[index % COLORS_MAP.length]} />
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
        <div className="flex justify-center gap-4 mt-2">
          {pieData.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-1">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: COLORS_MAP[index % COLORS_MAP.length] }}
              />
              <span className="text-xs text-muted-foreground">{entry.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
