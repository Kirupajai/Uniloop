// US-12: checks for the sign-up and sign-in forms. Returns { errors, value }.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function allowedDomains() {
  return (process.env.ALLOWED_EMAIL_DOMAINS || '')
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
}

export function validateSignUp(body = {}) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name) errors.name = 'Full name is required.';
  else if (name.length > 60) errors.name = 'Full name must be 60 characters or fewer.';

  if (!email) errors.email = 'Email is required.';
  else if (!EMAIL.test(email) || email.length > 254) errors.email = 'Please enter a valid email address.';
  else {
    const domains = allowedDomains();
    if (domains.length > 0 && !domains.includes(email.split('@')[1])) {
      errors.email = `Please use your campus email (${domains.map((d) => `@${d}`).join(' or ')}).`;
    }
  }

  const role = typeof body.role === 'string' ? body.role : '';
  if (!['Student', 'Regular Faculty', 'Visiting Faculty', 'Supporting / Admin Staff'].includes(role)) errors.role = 'Please choose who you are on campus.';

  const hostel = typeof body.hostel === 'string' ? body.hostel : '';
  if (!['Boys Hostel', 'Girls Hostel', 'Guest House', 'None'].includes(hostel)) errors.hostel = 'Please choose where you stay.';

  if (!password) errors.password = 'Password is required.';
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters.';
  else if (password.length > 72) errors.password = 'Password must be 72 characters or fewer.';

  return { errors, value: { name, email, password, role, hostel: hostel === 'None' ? null : hostel } };
}

export function validateSignIn(body = {}) {
  const errors = {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!email) errors.email = 'Email is required.';
  if (!password) errors.password = 'Password is required.';
  return { errors, value: { email, password } };
}
