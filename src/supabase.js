
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bawksgwnmmoyzpqqsddn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhd2tzZ3dubW1veXpwcXFzZGRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1OTc0MDAsImV4cCI6MjA4NDE3MzQwMH0.mPi8dIdzKbFUlbug93rL-uQCQU1Q6Ls5d6cWXjKYNSQ';

export const supabase = createClient(supabaseUrl, supabaseKey);
