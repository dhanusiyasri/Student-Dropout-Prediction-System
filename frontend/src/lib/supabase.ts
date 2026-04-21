import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://uquqzmovebsejwqkiosb.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVxdXF6bW92ZWJzZWp3cWtpb3NiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3MzgwNTQsImV4cCI6MjA5MjMxNDA1NH0.5nn3HdnzHPfPFf_uPL3hyBZ_oQtDjjHA2HHRkTibqAQ';

export const supabase = createClient(supabaseUrl, supabaseKey);
