// Videos for the Green (async) line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "8aGhZQkoFbQ": { title: "What the heck is the event loop anyway? | Philip Roberts | JSConf EU", channel: "JSConf", handle: "@jsconf_", checked: '2026-12-26' },
  "i2SPq-nb3NQ": { title: "Learn JavaScript CALLBACKS in 7 minutes! 🤙", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "RvYYCGs45L4": { title: "JavaScript Promise in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "vn3tm0quoqE": { title: "The Async Await Episode I Promised", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "DlTVt1rZjIo": { title: "Promise APIs + Interview Questions 🔥 | S.02 Ep.05 - Namaste JavaScript | all, allSettled, race, any", channel: "Akshay Saini", handle: "@akshaymarch7", checked: '2026-12-26' },
  "cuEtnrL9-H0": { title: "Learn Fetch API In 6 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "I5oDbp_U-fQ": { title: "Async iterators (for await ... of) in JavaScript", channel: "Fun Fun Function", handle: "@funfunfunction", checked: '2026-12-26' },
  "Gcp7triXFjg": { title: "JavaScript Web Workers Explained", channel: "DevSage", handle: "@DevSage", checked: '2026-12-26' },
};

export const LESSONS = {
  c1: { video: "8aGhZQkoFbQ" },
  c2: { video: "i2SPq-nb3NQ", note: "Covers callbacks. Timers, debounce and throttle are in the lesson." },
  c3: { video: "RvYYCGs45L4" },
  c4: { video: "vn3tm0quoqE" },
  c5: { video: "DlTVt1rZjIo", note: "Covers Promise.all, allSettled, race and any. Retries, limits and AbortController are in the lesson. It is long, so the chapters help." },
  c6: { video: "cuEtnrL9-H0" },
  c7: { video: "I5oDbp_U-fQ", note: "Covers for await...of. ReadableStream and TextDecoderStream are in the lesson." },
  c8: { video: "Gcp7triXFjg" },
};
