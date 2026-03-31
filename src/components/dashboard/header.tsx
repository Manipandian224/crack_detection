'use client';

import { useAppStore } from '@/store';
import { Bell, RefreshCw, Download, Camera, Menu, Moon, Sun, Wifi, WifiOff, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onCaptureImage?: () => void;
  onUploadClick?: () => void;
  onDownloadReport?: () => void;
  onRefresh?: () => void;
}

export function Header({ onCaptureImage, onUploadClick, onDownloadReport, onRefresh }: HeaderProps) {
  const { unreadAlerts, alerts, markAlertRead, setSidebarOpen, sidebarOpen, systemStatuses } = useAppStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Determine overall status
  const isOnline = systemStatuses && systemStatuses.some(s => s.status === 'online');
  const cameraStatus = systemStatuses?.find(s => s.component === 'esp32-cam')?.status;

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm transition-colors duration-300">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
              CrackVision AI
            </h2>
            <Badge 
              variant="outline" 
              className={cn(
                "hidden sm:flex items-center gap-1",
                isOnline ? "border-green-500 text-green-500 bg-green-500/10" : "border-red-500 text-red-500 bg-red-500/10"
              )}
            >
              {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              {isOnline ? 'System Online' : 'System Offline'}
            </Badge>
            {cameraStatus === 'online' && (
              <Badge variant="outline" className="hidden md:flex border-blue-500 text-blue-500 bg-blue-500/10 items-center gap-1 animate-pulse">
                <Camera className="w-3 h-3" /> Camera Active
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground hidden sm:block">Real-time intelligent diagnostic dashboard</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Capture Button */}
        <Button
          variant="default"
          size="sm"
          onClick={onCaptureImage}
          className="gap-2 shadow-md hover:shadow-lg transition-all"
        >
          <Camera className="w-4 h-4" />
          <span className="hidden sm:inline">Capture</span>
        </Button>

        {/* Upload Button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={onUploadClick}
          className="gap-2 shadow-sm transition-all bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20"
        >
          <Upload className="w-4 h-4" />
          <span className="hidden sm:inline">Upload Image</span>
        </Button>

        {/* Download Report */}
        <Button
          variant="outline"
          size="sm"
          onClick={onDownloadReport}
          className="gap-2 hidden sm:flex"
        >
          <Download className="w-4 h-4" />
          <span>Report</span>
        </Button>

        <div className="h-6 w-px bg-border mx-1 hidden sm:block"></div>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="relative"
        >
          {mounted && (
            <>
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </>
          )}
        </Button>

        {/* Refresh */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onRefresh}
          className="hover:rotate-180 transition-transform duration-500"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              {unreadAlerts > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-destructive">
                  {unreadAlerts}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {alerts.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground text-sm">
                No notifications
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto">
                {alerts.slice(0, 5).map((alert) => (
                  <DropdownMenuItem
                    key={alert.id}
                    className={cn(
                      'flex flex-col items-start gap-1 p-3 cursor-pointer',
                      !alert.read && 'bg-primary/5'
                    )}
                    onClick={() => markAlertRead(alert.id)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        alert.severity === 'critical' && 'bg-red-500',
                        alert.severity === 'high' && 'bg-orange-500',
                        alert.severity === 'medium' && 'bg-yellow-500',
                        alert.severity === 'low' && 'bg-green-500'
                      )} />
                      <span className="font-medium text-sm">{alert.type}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {alert.message}
                    </p>
                    <span className="text-xs text-muted-foreground">
                      {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </DropdownMenuItem>
                ))}
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
