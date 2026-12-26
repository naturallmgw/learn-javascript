// Videos for the Red (basics) line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "DHjqpvDnNGE": { title: "JavaScript in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "nbX0MIV7-Ek": { title: "JavaScript VARIABLES are easy! 📦", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "FyGIKD2fxIo": { title: "JavaScript ARITHMETIC OPERATORS in 8 minutes! ➕", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "wssvLtVSFeI": { title: "Useful JavaScript STRING METHODS 🧵", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "ovWYhDVQiR8": { title: "Learn JavaScript LOGICAL OPERATORS in 5 minutes ❗", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "PgUXiprlg1k": { title: "If statements in JavaScript are easy 🤔", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "ZOQYIWLngSU": { title: "Learn JavaScript FOR LOOPS in 5 minutes! 🔂", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "HFaxylC7bUc": { title: "JavaScript FUNCTIONS are easy! 📞", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "yQ1fz8LY354": { title: "Learn JavaScript ARRAYS in 8 minutes! 🗃", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "lo7o91qLzxc": { title: "Learn JavaScript OBJECTS in 7 minutes! 🧍", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
};

export const LESSONS = {
  a1: { video: "DHjqpvDnNGE" },
  a2: { video: "nbX0MIV7-Ek" },
  a3: { video: "FyGIKD2fxIo", note: "Covers the operators. Why 0.1 + 0.2 is not 0.3 is explained in the lesson." },
  a4: { video: "wssvLtVSFeI", note: "Covers the common string methods. Template literals and Unicode are in the lesson." },
  a5: { video: "ovWYhDVQiR8", note: "Covers &&, || and !. Strict equality, truthy values and ?? are in the lesson." },
  a6: { video: "PgUXiprlg1k", note: "Covers if and else. switch and the ternary operator are in the lesson." },
  a7: { video: "ZOQYIWLngSU", note: "Covers for loops, break and continue. while, for...of and for...in are in the lesson." },
  a8: { video: "HFaxylC7bUc" },
  a9: { video: "yQ1fz8LY354" },
  a10: { video: "lo7o91qLzxc" },
};
