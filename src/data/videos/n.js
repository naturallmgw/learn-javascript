// Videos for the Node line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "ENrzD9HAZK4": { title: "Node.js Ultimate Beginner’s Guide in 7 Easy Steps", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "yQBw8skBdZU": { title: "Reading and Writing Files with Node.js | Node JS Beginners Tutorial", channel: "Dave Gray", handle: "@DaveGrayTeachesCode", checked: '2026-12-26' },
  "O37n35XUxj0": { title: "How to use read and write streams in node.js for BIG CSV files", channel: "Web Dev Cody", handle: "@WebDevCody", checked: '2026-12-26' },
  "3ZAKY-CDKog": { title: "How to Build a Web Server with Node JS | Node.js Tutorials for Beginners", channel: "Dave Gray", handle: "@DaveGrayTeachesCode", checked: '2026-12-26' },
  "SccSCuHhOw0": { title: "Learn Express JS In 35 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "ZRYn6tgnEgM": { title: "Node JS SQLite Crash Course", channel: "Byte Myke", handle: "@bytemyke", checked: '2026-12-26' },
  "UBUNrFtufWo": { title: "Session vs Token Authentication in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "1BfCnjr_Vjg": { title: "WebSockets in 100 Seconds & Beyond with Socket.io", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "_oHByo8tiEY": { title: "I created a Command Line Game for you // 5-Minute Node.js CLI Project", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "tNpoc86cHrQ": { title: "How to Deploy a Node/Express App to Render | Node/Express Render Deployment", channel: "Arpan Neupane", handle: "@ArpanNeupaneProductions", checked: '2026-12-26' },
  "Gjnup-PuquQ": { title: "Docker in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
};

export const LESSONS = {
  n1: { video: "ENrzD9HAZK4" },
  n2: { video: "yQBw8skBdZU" },
  n3: { video: "O37n35XUxj0", note: "Reads and writes a big file with streams. Transform streams and pipeline are in the lesson." },
  n4: { video: "3ZAKY-CDKog" },
  n5: { video: "SccSCuHhOw0" },
  n6: { video: "ZRYn6tgnEgM", note: "Uses SQLite. PostgreSQL, MongoDB and ORMs are in the lesson." },
  n7: { video: "UBUNrFtufWo", note: "Compares sessions and tokens. Password hashing and rate limiting are in the lesson." },
  n8: { video: "1BfCnjr_Vjg" },
  n9: { video: "_oHByo8tiEY", note: "Builds a CLI with npm packages. The lesson uses Node’s built-in util.parseArgs." },
  n10: { video: "tNpoc86cHrQ", note: "Shows one host, Render. Config, logging and Docker are in the lesson.", more: ["Gjnup-PuquQ"] },
};
