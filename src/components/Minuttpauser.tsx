'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

/**
 * Tre ganger ett minutt, spredt utover dagen. Hver pause kan startes med klokke eller bare hukes av.
 * Medlemmer lagrer i tabellen minuttpauser (RLS). På den åpne prøveøkta (abs = 0) lagres det bare på enheten.
 */
export default function Minuttpauser({ snacks, abs, day, T }: { snacks: [string, string][]; abs: number; day: number; T: (x: string) => ReactNode }) {
  const lkey = `pm-pause-${abs || new Date().toISOString().slice(0, 10)}-${day}`;
  const [tatt, setTatt] = useState<number[]>([]);
  const [run, setRun] = useState<{ i: number; end: number } | null>(null);
  const [left, setLeft] = useState(60);
  const [err, setErr] = useState(false);
  const uid = useRef<string | null>(null);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    let alive = true;
    try { const v = JSON.parse(localStorage.getItem(lkey) || '[]'); if (Array.isArray(v)) setTatt(v); } catch { /* tomt */ }
    if (!abs) return;
    (async () => {
      const sb = supabaseBrowser();
      const { data: { user } } = await sb.auth.getUser();
      if (!user || !alive) return;
      uid.current = user.id;
      const { data } = await sb.from('minuttpauser').select('tatt').eq('week_abs', abs).eq('day_idx', day).maybeSingle();
      if (alive && data) setTatt((data.tatt as number[]) ?? []);
    })();
    return () => { alive = false; };
  }, [abs, day, lkey]);

  async function lagre(neste: number[]) {
    setTatt(neste);
    try { localStorage.setItem(lkey, JSON.stringify(neste)); } catch { /* ignorer */ }
    if (!abs || !uid.current) return;
    const { error } = await supabaseBrowser().from('minuttpauser')
      .upsert({ user_id: uid.current, week_abs: abs, day_idx: day, tatt: neste, updated_at: new Date().toISOString() }, { onConflict: 'user_id,week_abs,day_idx' });
    setErr(!!error);
  }
  const bytt = (i: number) => lagre(tatt.includes(i) ? tatt.filter(x => x !== i) : [...tatt, i].sort());

  useEffect(() => {
    if (!run) return;
    const tick = () => {
      const s = Math.max(0, Math.ceil((run.end - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) { pip(); setRun(null); if (!tatt.includes(run.i)) lagre([...tatt, run.i].sort()); }
    };
    tick();
    const iv = setInterval(tick, 200);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  function pip() {
    try {
      const c = audio.current; if (!c) return;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'square'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.12, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.45);
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.45);
    } catch { /* ingen lyd */ }
  }
  function start(i: number) {
    try { audio.current = audio.current ?? new AudioContext(); audio.current.resume?.(); } catch { /* */ }
    setLeft(60); setRun({ i, end: Date.now() + 60000 });
  }

  return (
    <section className="card pauser" aria-label="Minuttpauser">
      <div className="p-head">
        <span className="eyebrow">Minuttpauser · 3 × 1 minutt</span>
        <span className="mono p-tell">{tatt.length} AV 3 TATT</span>
      </div>
      <p>Ta dem når det passer: morgen, lunsj og kveld. Ikke rett etter økta.</p>
      {snacks.map(([navn, tekst], i) => {
        const ok = tatt.includes(i), going = run?.i === i;
        return (
          <div key={navn} className={`p-rad${ok ? ' tatt' : ''}${going ? ' going' : ''}`}>
            <button type="button" className="p-hake" aria-pressed={ok} aria-label={`${navn}: ${ok ? 'tatt, trykk for å angre' : 'huk av'}`} onClick={() => bytt(i)}>
              {ok && <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M4 10.5l4 4 8-9" /></svg>}
            </button>
            <div><b>{T(navn)}</b><span>{tekst}</span></div>
            <button type="button" className="btn btn-line btn-sm p-start" onClick={() => (going ? setRun(null) : start(i))} aria-label={going ? `Stopp ${navn}` : `Start 1 minutt ${navn}`}>{going ? `0:${left < 10 ? '0' : ''}${left === 60 ? '60' : left}`.replace('0:60', '1:00') : 'Start'}</button>
          </div>
        );
      })}
      {err && <div className="err">Fikk ikke lagret på kontoen. Avhukingen er lagret på denne enheten.</div>}
    </section>
  );
}
