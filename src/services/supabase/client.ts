import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../../config';

// Saved sign-ins are stored under this key. By default supabase-js builds it from
// the address in SUPABASE_URL, so moving to auth.mycorner.place would sign
// everyone out. Keep it fixed.
const SESSION_STORAGE_KEY = 'sb-rmwmzfdkkqykyhjazmjj-auth-token';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    storageKey: SESSION_STORAGE_KEY,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
