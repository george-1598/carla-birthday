import { createClient } from '@supabase/supabase-js';

// Same Supabase project as the advent calendar. Both values are public by
// design: the anon key can only call the omitb_ functions (see supabase/migrations).
const SUPABASE_URL = 'https://bqxkqiugvsclczhnszlp.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJxeGtxaXVndnNjbGN6aG5zemxwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MzM5ODAsImV4cCI6MjExMTIwOTk4MH0.5XF4fAKd4gbQnUvxDQxTgh-gTRNM90VJrSgr9RFoFnQ';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });

export type Step = 'search' | 'cipher' | 'photo' | 'accuse';
export const STEPS: Step[] = ['search', 'cipher', 'photo', 'accuse'];

export interface Voucher { title?: string; note?: string }
export interface CaseState {
  name: string;
  solved: Step[];
  photos: { puzzle?: string; george?: string; credits?: string[] };
  finale: {
    letter: string;
    voucher: Voucher;
    promise: { title?: string; note?: string };
    translations?: Partial<Record<string, { letter?: string; voucherNote?: string; promiseTitle?: string; promiseNote?: string }>>;
  } | null;
}

export function photoUrl(path: string | undefined): string | undefined {
  return path ? `${SUPABASE_URL}/storage/v1/object/public/omitb/${path}` : undefined;
}

export async function loadCase(token: string): Promise<CaseState | null> {
  const { data, error } = await supabase.rpc('omitb_state', { p_token: token, p_player: playerId() });
  if (error) throw error;
  return (data as CaseState) ?? null;
}

export async function solve(token: string, step: Step, answer: string): Promise<{ ok: boolean; state: CaseState }> {
  const { data, error } = await supabase.rpc('omitb_solve', { p_token: token, p_player: playerId(), p_step: step, p_answer: answer });
  if (error) throw error;
  if (!data) throw new Error('Unknown case');
  return data as { ok: boolean; state: CaseState };
}

export async function restart(token: string): Promise<CaseState> {
  const { data, error } = await supabase.rpc('omitb_restart', { p_token: token, p_player: playerId() });
  if (error) throw error;
  if (!data) throw new Error('Unknown case');
  return data as CaseState;
}

/** Forgets everything this device remembers about the case (searched flats, intro seen). */
export function forgetLocal() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('omitb-') && !['omitb-token', 'omitb-player', 'omitb-lang'].includes(key)) localStorage.removeItem(key);
  }
}

/**
 * Who is playing: a random id kept in this browser. Progress belongs to it, so
 * "Start over" only wipes this player's game, not anyone else's on the same link.
 */
export function playerId(): string {
  let id = localStorage.getItem('omitb-player');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('omitb-player', id);
  }
  return id;
}

/** The case token comes from the link (#token) and is remembered on this device. */
export function caseToken(): string | null {
  const fromHash = location.hash.replace(/^#/, '').trim();
  if (fromHash) {
    localStorage.setItem('omitb-token', fromHash);
    history.replaceState(null, '', location.pathname + location.search);
    return fromHash;
  }
  return localStorage.getItem('omitb-token');
}

/** Small per-device memory (which apartments were searched, intro seen…). */
export function remember<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`omitb-${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function store(key: string, value: unknown) {
  localStorage.setItem(`omitb-${key}`, JSON.stringify(value));
}
