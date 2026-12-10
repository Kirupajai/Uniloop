// US-12: lets a request through only if it carries a valid sign-in token.
// The token is checked with Supabase Auth on every request.
import { supabase } from '../config/supabase.js';

// Spec 005: set at sign-up only (cannot be changed in the app), decides which laundry a person sees.
export const HOSTELS = ['Boys Hostel', 'Girls Hostel', 'Guest House'];
// D1 §2: the four internal member groups. Self-declared, so it never grants admin rights.
export const MEMBER_ROLES = ['Student', 'Regular Faculty', 'Visiting Faculty', 'Supporting / Admin Staff'];

export function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || user.email,
    role: MEMBER_ROLES.includes(user.user_metadata?.role) ? user.user_metadata.role : null,
    hostel: HOSTELS.includes(user.user_metadata?.hostel) ? user.user_metadata.hostel : null,
  };
}

export async function requireAuth(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ error: 'Your session has ended. Please sign in again.' });
  }

  req.user = toPublicUser(data.user);
  req.accessToken = token;
  return next();
}
