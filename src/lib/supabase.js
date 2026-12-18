// Connexion à Supabase (comptes + base de données).
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_CLE_PUBLIQUE } from '../config.js';

// true quand les infos Supabase sont remplies dans config.js
export const estConfigure = Boolean(SUPABASE_URL && SUPABASE_CLE_PUBLIQUE);

export const supabase = estConfigure ? createClient(SUPABASE_URL, SUPABASE_CLE_PUBLIQUE) : null;
