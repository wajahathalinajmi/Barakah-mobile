import 'react-native-url-polyfill/auto';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

const secureStorage = {
  getItem: (key: string): Promise<string | null> => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string): Promise<void> => SecureStore.setItemAsync(key, value),
  removeItem: (key: string): Promise<void> => SecureStore.deleteItemAsync(key),
};

declare const process: { env: { EXPO_PUBLIC_SUPABASE_URL?: string; EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string } };
export const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://axbzivqsxvjwnrmvcocu.supabase.co';
export const supabasePublicKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_bkYs2B2DbKOkiXww6C2edA_PO7LOCPL';

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublicKey);
export const supabase = createClient(supabaseUrl, supabasePublicKey || 'missing-publishable-key', {
  auth: { storage: secureStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce' },
});

