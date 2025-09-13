import { createClient } from '@supabase/supabase-js'

// Get URL and key from environment variables or use fallback values
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://noufpsodmzfygcbxrnpv.supabase.co';
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vdWZwc29kbXpmeWdjYnhybnB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDI0OTM4NjgsImV4cCI6MjA1ODA2OTg2OH0.-gSBei7O5gSaD9j3T-yyaLSk8-D3RT-ED-Bmbw7CDMw';

// Log the URL and key (remove this in production)
console.log('Supabase URL:', supabaseUrl);
console.log('Using Supabase key:', supabaseKey ? 'Key found' : 'Missing key');

export const supabase = createClient(supabaseUrl, supabaseKey);