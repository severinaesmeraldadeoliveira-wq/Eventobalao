
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sbbicojjhdjyvbaiwbgc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNiYmljb2pqaGRqeXZiYWl3YmdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwMjMzNDQsImV4cCI6MjA4MTU5OTM0NH0.IcU3yuuV77Vo0mItXAVTLWBYEhzyhoN6aoVzTiGn33U';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
