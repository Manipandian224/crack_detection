import { supabase } from './supabaseClient';
import { SensorData } from '@/types';

export async function fetchLatestSensorData(): Promise<SensorData | null> {
  const { data, error } = await supabase
    .from('sensor_readings')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching latest sensor data:', error);
    return null;
  }

  if (data) {
    return {
      id: data.id,
      temperature: data.temperature,
      humidity: data.humidity,
      load: data.weight, // mapping weight to dashboard 'load' metric
      vibrationX: data.accel_x,
      vibrationY: data.accel_y,
      vibrationZ: data.accel_z,
      vibrationMagnitude: data.accel_magnitude,
      createdAt: data.created_at
    };
  }
  return null;
}

export async function insertSensorData(payload: any) {
  const { data, error } = await supabase
    .from('sensor_readings')
    .insert([payload]);
    
  if (error) {
    console.error('Error inserting data:', error);
  }
  return { data, error };
}

export async function fetchGalleryImages() {
  try {
    const { data, error } = await supabase.storage
      .from('crack-images')
      .list('', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      });

    if (error) {
      console.error('Error listing Supabase Storage files:', error);
      return [];
    }

    if (!data) return [];

    const imageUrls = data.map((file) => {
      const { data: publicUrl } = supabase.storage
        .from('crack-images')
        .getPublicUrl(file.name);
      
      return {
        id: file.id,
        name: file.name,
        url: publicUrl.publicUrl,
        createdAt: file.created_at
      };
    });

    return imageUrls;
  } catch (err) {
    console.error('Unexpected error in fetchGalleryImages:', err);
    return [];
  }
}

export async function fetchLatestStorageImage(): Promise<string | null> {
  try {
    const { data, error } = await supabase.storage
      .from('crack-images')
      .list('', {
        limit: 1,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
      });

    if (error || !data || data.length === 0) return null;

    const { data: publicUrl } = supabase.storage
      .from('crack-images')
      .getPublicUrl(data[0].name);

    return publicUrl.publicUrl;
  } catch (err) {
    console.error('Error fetching latest storage image:', err);
    return null;
  }
}
