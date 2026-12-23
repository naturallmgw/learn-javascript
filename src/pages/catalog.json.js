// The course's lines and stations as JSON, read by the NLM Learn hub
// (https://naturallmgw.github.io/) to show progress per course and per line.
import { T, ALL } from '../data/curriculum.js';

export function GET() {
  const tracks = T.map((t) => ({
    id: t.id,
    name: `${t.line}: ${t.name}`,
    mods: t.mods.map((m) => ({ id: m[0], title: m[1], lesson: ALL.find((a) => a.id === m[0]).lesson })),
  }));
  return new Response(JSON.stringify({ tracks }), { headers: { 'Content-Type': 'application/json' } });
}
