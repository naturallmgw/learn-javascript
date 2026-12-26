// Videos for the Orange (the browser) line. Each id was found on YouTube and confirmed through YouTube's oEmbed endpoint.
// VIDEOS: id -> { title, channel, handle, checked }. LESSONS: station -> { video, note?, more? }.
export const VIDEOS = {
  "BMuFBYw91UQ": { title: "What Is The Fastest Way To Load JavaScript", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "FQtjI1PC5Z0": { title: "Learn JavaScript ELEMENT SELECTORS easy! 📑", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "WCRi7y6aNrQ": { title: "How to ADD/CHANGE HTML using JavaScript 🛠️", channel: "Bro Code", handle: "@BroCodez", checked: '2026-12-26' },
  "XF1_MlZ5l6M": { title: "Learn JavaScript Event Listeners In 18 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "In0nB0ABaUk": { title: "JavaScript Form Validation", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "tS6oP1NveoI": { title: "requestAnimationFrame() - Beau teaches JavaScript", channel: "freeCodeCamp.org", handle: "@freecodecamp", checked: '2026-12-26' },
  "GihQAC1I39Q": { title: "JavaScript Cookies vs Local Storage vs Session Storage", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "2IbRtjez6ag": { title: "Learn Intersection Observer In 15 Minutes", channel: "Web Dev Simplified", handle: "@WebDevSimplified", checked: '2026-12-26' },
  "c-1dBd1_G8A": { title: "JavaScript Game Tutorial with HTML Canvas", channel: "Franks laboratory", handle: "@Frankslaboratory", checked: '2026-12-26' },
  "Pe0Ce1WtnUM": { title: "Controlling focus with tabindex -- A11ycasts #04", channel: "Chrome for Developers", handle: "@ChromeDevs", checked: '2026-12-26' },
  "SmE4OwHztCc": { title: "Ryan Seddon: So how does the browser actually render a website | JSConf EU 2015", channel: "JSConf", handle: "@jsconf_", checked: '2026-12-26' },
};

export const LESSONS = {
  d1: { video: "BMuFBYw91UQ", note: "Covers loading scripts with defer, async and modules. The DOM tree and load events are in the lesson." },
  d2: { video: "FQtjI1PC5Z0" },
  d3: { video: "WCRi7y6aNrQ" },
  d4: { video: "XF1_MlZ5l6M" },
  d5: { video: "In0nB0ABaUk", note: "Covers custom validation. FormData and the Constraint Validation API are in the lesson." },
  d6: { video: "tS6oP1NveoI", note: "Covers requestAnimationFrame. Styles, CSS variables and the Web Animations API are in the lesson." },
  d7: { video: "GihQAC1I39Q", note: "Compares localStorage, sessionStorage and cookies. IndexedDB and the Cache API are in the lesson." },
  d8: { video: "2IbRtjez6ag", note: "Covers IntersectionObserver. URL, History, Clipboard and the other APIs are in the lesson." },
  d9: { video: "c-1dBd1_G8A" },
  d10: { video: "Pe0Ce1WtnUM", note: "Covers focus and tabindex. ARIA, live regions and dialogs are in the lesson." },
  d11: { video: "SmE4OwHztCc", note: "Explains how the browser renders a page. Measuring and Core Web Vitals are in the lesson." },
};
