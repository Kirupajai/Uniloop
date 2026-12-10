// US-12: account creation and sign-in. Passwords go straight to Supabase Auth,
// which stores them hashed; this code never saves or logs a password.
import { createClient } from '@supabase/supabase-js';
import { supabase } from '../config/supabase.js';
import { toPublicUser } from '../middleware/requireAuth.js';
import { validateSignUp, validateSignIn } from '../validation/auth.js';

const INVALID_LOGIN = 'Email or password is incorrect.';

// A fresh, throw-away client for each sign-in, so one person's session can never
// leak into the shared server client that talks to the database.
function sessionClient() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function sessionResponse(session, user) {
  return {
    user: toPublicUser(user),
    session: {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: session.expires_at,
    },
  };
}

async function signIn(email, password) {
  const { data, error } = await sessionClient().auth.signInWithPassword({ email, password });
  if (error || !data?.session) return null;
  return sessionResponse(data.session, data.user);
}

/** POST /api/auth/signup  body: { name, email, password } */
export async function signUp(req, res) {
  const { errors, value } = validateSignUp(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', details: errors });
  }

  // email_confirm: true — no confirmation email is sent (avoids email limits).
  const { error } = await supabase.auth.admin.createUser({
    email: value.email,
    password: value.password,
    email_confirm: true,
    user_metadata: { full_name: value.name, role: value.role, hostel: value.hostel },
  });

  if (error) {
    if (error.code === 'email_exists' || /already (been )?registered/i.test(error.message)) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in.',
        details: { email: 'An account with this email already exists.' },
      });
    }
    if (error.code === 'weak_password') {
      return res.status(400).json({ error: 'Please choose a stronger password.', details: { password: error.message } });
    }
    throw new Error(`Creating account failed: ${error.message}`);
  }

  const result = await signIn(value.email, value.password);
  if (!result) throw new Error('Account created but sign-in failed');
  return res.status(201).json(result);
}

/** POST /api/auth/login  body: { email, password } */
export async function logIn(req, res) {
  const { errors, value } = validateSignIn(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Please fix the highlighted fields.', details: errors });
  }
  const result = await signIn(value.email, value.password);
  if (!result) return res.status(401).json({ error: INVALID_LOGIN });
  return res.json(result);
}

/** POST /api/auth/refresh  body: { refresh_token } — keeps the user signed in after the 1-hour token expires */
export async function refresh(req, res) {
  const token = typeof req.body?.refresh_token === 'string' ? req.body.refresh_token : '';
  if (!token) return res.status(401).json({ error: 'Please sign in again.' });
  const { data, error } = await sessionClient().auth.refreshSession({ refresh_token: token });
  if (error || !data?.session) return res.status(401).json({ error: 'Your session has ended. Please sign in again.' });
  return res.json(sessionResponse(data.session, data.user));
}

/** GET /api/auth/me — who is signed in (used when the website opens) */
export function me(req, res) {
  return res.json({ user: req.user });
}

/** POST /api/auth/logout — ends the session on the server too */
export async function logOut(req, res) {
  await supabase.auth.admin.signOut(req.accessToken).catch(() => {});
  return res.status(204).end();
}
