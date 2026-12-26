// Videos for the Purple (tools) line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "cRHQNNcYf6s": { title: "JavaScript ES6 Modules", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "jHDhaSSKmB0": { title: "NPM Crash Course", channel: "Traversy Media", handle: "@TraversyMedia", checked: '2026-12-26' },
  "KCrXgy8qtjM": { title: "Vite in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "St1YSNoB36Y": { title: "ESLint (and Prettier) Quickstart - Lint your javascipt code the right way", channel: "Justin Brooks", handle: "@CodingWithJustin", checked: '2026-12-26' },
  "zuKbR4Q428o": { title: "JavaScript Unit Testing Tutorial for Beginners", channel: "Programming with Mosh", handle: "@programmingwithmosh", checked: '2026-12-26' },
  "L8CDt1J3DAw": { title: "Beyond Console Log in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "EoaDgUgS6QA": { title: "Cross-Site Scripting (XSS) Explained", channel: "PwnFunction", handle: "@PwnFunction", checked: '2026-12-26' },
};

export const LESSONS = {
  e1: { video: "cRHQNNcYf6s", note: "Covers import and export. Dynamic import and CommonJS are in the lesson." },
  e2: { video: "jHDhaSSKmB0" },
  e3: { video: "KCrXgy8qtjM" },
  e4: { video: "St1YSNoB36Y", note: "Uses the older .eslintrc file. The lesson shows the current flat config." },
  e5: { video: "zuKbR4Q428o" },
  e6: { video: "L8CDt1J3DAw", note: "Covers console methods. Breakpoints and DevTools are in the lesson." },
  e7: { video: "EoaDgUgS6QA", note: "Covers cross-site scripting. CSP, CSRF and supply-chain risks are in the lesson." },
};
