// Videos for the Blue (the language in depth) line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "EvfRXyKa_GI": { title: "Learn JavaScript Hoisting In 5 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "vKJpN5FAeF4": { title: "Closures Explained in 100 Seconds // Tricky JavaScript Interview Prep", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "2mRN8FyjnE4": { title: "JavaScript \"this\" Keyword Explained", channel: "dcode", handle: "@dcode-software", checked: '2026-12-26' },
  "R8rmfD9Y5-c": { title: "8 Must Know JavaScript Array Methods", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "UgEaJBz3bjY": { title: "JS Destructuring in 100 Seconds", channel: "Fireship", handle: "@Fireship", checked: '2026-12-26' },
  "KQVCAnh6Afk": { title: "JavaScript GETTERS & SETTERS are awesome!!! 📐", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "01jVgCK-HX4": { title: "Visually Understanding JavaScript Prototypes", channel: "Steve Griffith - Prof3ssorSt3v3", handle: "@SteveGriffith-Prof3ssorSt3v3", checked: '2026-12-26' },
  "U2vxAEiaVRY": { title: "Learn JavaScript CLASSES in 6 minutes! 🏭", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "NwoAZF66_Go": { title: "JavaScript Error handling in 9 minutes! ⚠", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "De6JOU9yaGM": { title: "You Should Use Maps and Sets in JS", channel: "Syntax", handle: "@syntaxfm", checked: '2026-12-26' },
  "IJ6EgdiI_wU": { title: "Learn JavaScript Generators In 12 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "qIU151UPOSY": { title: "JavaScript Symbols - HTTP203", channel: "Chrome for Developers", handle: "@ChromeDevs", checked: '2026-12-26' },
  "LwYwz67l1lA": { title: "Learn JavaScript DATE objects in 8 minutes! 📅", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "rhzKDrUiJVk": { title: "Learn Regular Expressions In 20 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "iiADhChRriM": { title: "Learn JSON in 10 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
};

export const LESSONS = {
  b1: { video: "EvfRXyKa_GI", note: "Focuses on hoisting. The scope rules around it are in the lesson." },
  b2: { video: "vKJpN5FAeF4" },
  b3: { video: "2mRN8FyjnE4" },
  b4: { video: "R8rmfD9Y5-c" },
  b5: { video: "UgEaJBz3bjY", note: "Covers destructuring. Spread and rest are in the lesson." },
  b6: { video: "KQVCAnh6Afk", note: "Covers getters and setters. Property descriptors, freeze and copying are in the lesson." },
  b7: { video: "01jVgCK-HX4" },
  b8: { video: "U2vxAEiaVRY", note: "A short intro to classes. Private fields, static members and inheritance are in the lesson." },
  b9: { video: "NwoAZF66_Go" },
  b10: { video: "De6JOU9yaGM" },
  b11: { video: "IJ6EgdiI_wU" },
  b12: { video: "qIU151UPOSY" },
  b13: { video: "LwYwz67l1lA", note: "Covers the Date object. Intl formatting and Temporal are in the lesson." },
  b14: { video: "rhzKDrUiJVk" },
  b15: { video: "iiADhChRriM", note: "Covers JSON. structuredClone and deep equality are in the lesson." },
};
