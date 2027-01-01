// Replace YOUR_ADMIN_EMAIL_HERE with your exact creator Gmail (lowercase),
// OR set VITE_ADMIN_EMAIL in .env.local and Vercel Environment Variables.
const FALLBACK_ADMIN_EMAIL = 'YOUR_ADMIN_EMAIL_HERE';

export function getConfiguredAdminEmail(): string {
  const fromEnv = import.meta.env.VITE_ADMIN_EMAIL?.trim() || '';
  return (fromEnv || FALLBACK_ADMIN_EMAIL).trim().toLowerCase();
}

export function isAdminEmailConfigured(): boolean {
  const email = getConfiguredAdminEmail();
  return email.length > 0 && email.includes('@') && email !== 'your_admin_email_here';
}

export function isCreatorAdminEmail(email?: string | null): boolean {
  if (!isAdminEmailConfigured() || !email) return false;
  return email.trim().toLowerCase() === getConfiguredAdminEmail();
}
