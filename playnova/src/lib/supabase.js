import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://feuxlfhniebrtvivdxtz.supabase.co'
const SUPABASE_KEY = 'sb_publishable_MFjX6dDZB_JXdRmnW0ej_w_3LJBKMUG'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
