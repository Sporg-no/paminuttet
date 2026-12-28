import type { Metadata } from 'next';
import Link from 'next/link';
import { Brand } from '@/components/Brand';
import { DarkFooter } from '@/components/Footer';
import { WEEKS, schedule, calendarWeekForAbs } from '@/lib/program';
import ProgramView from '../program/ProgramView';

export const metadata: Metadata = {
  title: 'Ukas gratisøkt',
  description: 'Prøv en økt fra PÅ MINUTTET med timer og fem nivåer. Ny gratisøkt hver uke. Uten innlogging.',
};
export const dynamic = 'force-dynamic';

/** Offentlig prøveøkt: én økt per uke (mandagens), ingen innlogging. Resten av uka krever medlemskap. Adressen beholdes fordi den er delt i bio, story og e-post. */
export default function Page() {
  const sch = schedule();
  const week = WEEKS[sch.weekIdx];
  const one = { ...week, gym: [week.gym[0]], home: [week.home[0]] };
  return (
    <div className="page">
      <nav className="nav wrap"><Brand /><div className="nav-right"><Link href="/logg-inn" className="btn btn-line btn-sm">Logg inn</Link><Link href="/start" className="btn btn-sig btn-sm">7 dager gratis</Link></div></nav>
      <ProgramView demo weeks={[one]} labels={[calendarWeekForAbs(sch.abs)]} absList={[]} cycle={[]} currentIdx={0} note="Medlemmer ser hele uka og neste uke kommer søndag kl. 20." initialTrack="hjemme" welcome={false} needsPassword={false} />
      <DarkFooter />
    </div>
  );
}
