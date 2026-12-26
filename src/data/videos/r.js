// Videos for the frameworks line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "0C-y59betmY": { title: "The 3 Ways JavaScript Frameworks Render the DOM", channel: "Ryan Carniato", handle: "@ryansolid", checked: '2026-12-26' },
  "Tn6-PIqc4UM": { title: "React in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "0ZJgIjIuY7U": { title: "Learn useEffect In 13 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "nhBVL41-_Cw": { title: "Vue.js Explained in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "rv3Yq-B8qp4": { title: "Svelte in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "Sklc_fQBmcs": { title: "Next.js in 100 Seconds // Plus Full Beginner's Tutorial", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "m3OjWNFREJo": { title: "Electron JS in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
};

export const LESSONS = {
  r1: { video: "0C-y59betmY" },
  r2: { video: "Tn6-PIqc4UM" },
  r3: { video: "0ZJgIjIuY7U", note: "Covers useEffect. Custom hooks, useMemo and context are in the lesson." },
  r4: { video: "nhBVL41-_Cw", note: "Covers Vue. Svelte has its own short video beside it.", more: ["rv3Yq-B8qp4"] },
  r5: { video: "Sklc_fQBmcs", note: "Covers Next.js. Nuxt, SvelteKit and Astro are in the lesson." },
  r6: { video: "m3OjWNFREJo", note: "Covers Electron. PWAs, Tauri and React Native are in the lesson." },
};
