/** Typer og hjelpere for ukene. Ingen data her: denne filen kan brukes i nettleseren uten at upubliserte uker følger med. */
export type Timer =
  | { t: 'emom'; m: number }
  | { t: 'amrap'; m: number }
  | { t: 'every'; each: number; rounds: number }
  | { t: 'up'; cap: number }
  /** Mikrotrening: økta er en liste med bolker. s = sekunder, r = rad i tabellen som lyser, v = teksten i timeren per nivå (Nivå 4 → Grunnmur). */
  | { t: 'seg'; s: Segment[] };
export type Segment = { s: number; r: number; v: string[] };
export type Row = [string, string, string, string, string, string];
export type Day = {
  short: string; day: string; name: string; dur: string;
  optional?: boolean; benchmark?: boolean;
  A?: string[];
  B?: { t: string; l: string[] } | null;
  C: { fmt: string; timer: Timer; rows: Row[]; score: string };
  D?: string[];
  /** Mikrotrening: tre minuttpauser [navn, forklaring], eksempel i resultatfeltet, og økta resultatet sammenlignes med. */
  snacks?: [string, string][];
  ph?: string;
  ref?: { abs: number; day: number };
};
export type Track = 'gym' | 'hjemme';
/** Alle uker har to spor. Fra uke 13 er øktene mikrotrening (micro): 10 minutter, én klokke og minuttpauser. */
export type Week = { n: number; title: string; intro: string; micro?: boolean; gym: Day[]; home: Day[] };
export const isMicro = (w: Week) => !!w.micro;
export const daysOf = (w: Week, track: Track): Day[] => (track === 'gym' ? w.gym : w.home);
