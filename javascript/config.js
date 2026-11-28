const SUPABASE_URL = "https://ptcqeizzanfdaximolcb.supabase.co";

const SUPABASE_KEY = "sb_publishable_jRquuk9kBhZjaFTxBD8pkQ_6YsY7YBl";

window.db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    }
);