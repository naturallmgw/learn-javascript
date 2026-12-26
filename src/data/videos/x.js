// Videos for the capstones line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "y71CdVq5SvI": { title: "Build a TODO App With JavaScript (And Local Storage)", channel: "Envato", handle: "@envato", checked: '2026-12-26' },
  "EmhkLLWAZ8E": { title: "Code brick breaker game in Javascript HTML CSS", channel: "Kenny Yip Coding", handle: "@KennyYipCoding", checked: '2026-12-26' },
  "VaDUGPMjzOM": { title: "Create a weather app with JavaScript! ☀️", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "FKnzS_icp20": { title: "Testing Node Server with Jest and Supertest", channel: "Sam Meech-Ward", handle: "@SamMeechWard", checked: '2026-12-26' },
  "Rgvec9UA2_I": { title: "Build a Full Stack Notes App using MERN | MongoDB, Express, React JS, Node JS", channel: "Time To Program", handle: "@timetoprogram-yt", checked: '2026-12-26' },
  "1l4wHWQCCIc": { title: "How To Create Your Own Implementation Of JavaScript Promises", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
};

export const LESSONS = {
  x1: { video: "y71CdVq5SvI" },
  x2: { video: "EmhkLLWAZ8E" },
  x3: { video: "VaDUGPMjzOM", note: "Uses OpenWeatherMap, which needs a key. The capstone uses Open-Meteo, which does not." },
  x4: { video: "FKnzS_icp20", note: "Uses Jest and Supertest. The capstone uses node:test." },
  x5: { video: "Rgvec9UA2_I", note: "Uses MongoDB and tokens. The capstone uses SQLite and a session cookie." },
  x6: { video: "1l4wHWQCCIc", note: "Builds a Promise. The capstone also builds an EventEmitter, a store and a test runner." },
};
