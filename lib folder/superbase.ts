import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://temasvdlkrcastpvdk.supabase.co'
const supabaseAnonKey = 'sb_publishable_C3myxHddfe5Jj4uPP-v4jA_FPxbAzmx'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)