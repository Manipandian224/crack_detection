'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { SensorData } from '@/types';

export function useSupabaseRealtime(callbacks: {
  onSensorData?: (data: SensorData) => void;
}) {
  const callbacksRef = useRef(callbacks);

  useEffect(() => {
    callbacksRef.current = callbacks;
  }, [callbacks]);

  useEffect(() => {
    const channel = supabase
      .channel('sensor_readings_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'sensor_readings',
        },
        (payload) => {
          const raw = payload.new;
          const mappedData: SensorData = {
            id: raw.id,
            temperature: raw.temperature,
            humidity: raw.humidity,
            load: raw.weight, // Mapping Supabase weight -> load in store
            vibrationX: raw.accel_x,
            vibrationY: raw.accel_y,
            vibrationZ: raw.accel_z,
            vibrationMagnitude: raw.accel_magnitude,
            createdAt: raw.created_at
          };
          callbacksRef.current.onSensorData?.(mappedData);
          console.log('Realtime sensor reading received:', mappedData);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Connected to Supabase Realtime for sensor_readings');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);
}
