window.NOMARA_SUPABASE = (() => {
  // Supabase Project Credentials
  // NOTE: For browser-based storefronts, use your public "anon" key from:
  // Supabase Dashboard -> Project Settings -> API -> Project API keys -> "anon" "public"
  const url = 'https://mzitekvhbupthcfnfnbr.supabase.co';
  const anonKey = 'sb_publishable_s2psJRDwfkpSrcTyJeLHDQ_LQg141CR';
  const adminEmails = ['admin@nomara.ng'];

  const isConfigured = !!(
    url &&
    anonKey &&
    !url.includes('YOUR_PROJECT_ID') &&
    !anonKey.includes('YOUR_SUPABASE_ANON_KEY') &&
    url.startsWith('https://') &&
    window.supabase
  );

  const client = isConfigured
    ? window.supabase.createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

  return {
    url,
    anonKey,
    adminEmails,
    configured: isConfigured,
    client,
  };
})();
