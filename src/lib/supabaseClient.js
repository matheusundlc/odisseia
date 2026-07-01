import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "[supabaseClient] Variáveis VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY não encontradas. " +
    "Verifique se o arquivo .env.local existe na raiz do projeto."
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
