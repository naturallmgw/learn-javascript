// Videos for the TypeScript line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "zQnBQ4tB3ZA": { title: "TypeScript in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "NNS4a9_nY44": { title: "TypeScript Crash Course 2027: Everything You Need To Know", channel: "Traversy Media", handle: "@TraversyMedia", checked: '2026-12-26' },
  "OsFwOzr3_sE": { title: "TypeScript Tutorial #12 - Classes", channel: "Net Ninja", handle: "@NetNinja", checked: '2026-12-26' },
  "EcCTIExsqmI": { title: "Learn TypeScript Generics In 13 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "RjQpep8fBdo": { title: "Mapped Types - Advanced TypeScript", channel: "Dmytro Danylov", handle: "@DmytroDanylov", checked: '2026-12-26' },
  "eJXVEju3XLM": { title: "The TSConfig Cheat Sheet", channel: "Matt Pocock", handle: "@mattpocockuk", checked: '2026-12-26' },
};

export const LESSONS = {
  t1: { video: "zQnBQ4tB3ZA" },
  t2: { video: "NNS4a9_nY44" },
  t3: { video: "OsFwOzr3_sE", note: "Covers classes. Typing functions and overloads are in the lesson." },
  t4: { video: "EcCTIExsqmI" },
  t5: { video: "RjQpep8fBdo", note: "Covers mapped types. Conditional and template literal types are in the lesson." },
  t6: { video: "eJXVEju3XLM", note: "Covers tsconfig. Declaration files and migrating JavaScript are in the lesson." },
};
