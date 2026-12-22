import Landing from '@/components/Landing';
import LandingMikro from '@/components/LandingMikro';
import { microLive } from '@/lib/program';
import { supabaseServer } from '@/lib/supabase/server';

export default async function Home() {
  let loggedIn = false;
  try {
    const sb = await supabaseServer();
    const { data } = await sb.auth.getUser();
    loggedIn = !!data.user;
  } catch { /* uten Supabase-oppsett vises forsiden likevel */ }
  // Forsiden bytter i samme øyeblikk som første mikrotreningsuke slippes (søndag kl. 20)
  return microLive() ? <LandingMikro loggedIn={loggedIn} /> : <Landing loggedIn={loggedIn} />;
}
