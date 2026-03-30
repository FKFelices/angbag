import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

// Replace these with the URL and Key from your Supabase Dashboard
const supabaseUrl = 'https://sjmzyzpugirmvhpkklbg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNqbXp5enB1Z2lybXZocGtrbGJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NTM2MjAsImV4cCI6MjA5MDEyOTYyMH0.9x3m2poJm8e8Bg8rwFmPLBKCsJIQDSOOBuelkTjd_Gg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});