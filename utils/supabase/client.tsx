import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Create a single Supabase client instance immediately
const supabaseClient = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Export the singleton instance directly
export { supabaseClient };