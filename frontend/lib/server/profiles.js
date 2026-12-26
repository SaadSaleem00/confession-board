import 'server-only';
import { db } from './supabase';

// What anyone may see about a user. Never add the id or email here.
export async function getProfile(username) {
  const { data, error } = await db
    .from('profiles')
    .select('username, bio, avatar_url, created_at')
    .eq('username', username)
    .maybeSingle();
  if (error) throw error;
  return data;
}
