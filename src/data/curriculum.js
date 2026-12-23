// The whole course, drawn as a transit map: ten lines, each a run of stations (modules).
// Each module: [id, title, level, topics, what students build, lesson slug]
// A station counts as open once src/pages/lessons/<slug>.mdx exists (see below).
// Levels: b Beginner, i Intermediate, a Advanced.

export const LEVELS = {
  b: ['Beginner', 'B'],
  i: ['Intermediate', 'I'],
  a: ['Advanced', 'A'],
};

export const T = [
{id:'a',code:'R',line:'Red line',name:'Start here',short:'Start',blurb:'Your first JavaScript: values, variables, decisions, loops, functions, arrays and objects. No experience needed. Everything here runs in your browser as you read.',mods:[
['a1','What JavaScript is','b','Where JavaScript runs (browsers, Node.js, phones, servers), the browser console, a script tag in a page, how the language and the browser fit together, ECMAScript versions, reading this course','Say hello from the console, from a page and from a lab','what-javascript-is'],
['a2','Values and variables','b','let and const, why not var, naming rules, the seven primitive types and objects, typeof, assignment versus equality, comments, statements and semicolons','A little profile card stored in variables and printed out','values-and-variables'],
['a3','Numbers and maths','b','Arithmetic and precedence, the remainder operator, increment, why 0.1 + 0.2 is not 0.3, NaN and Infinity, Math, rounding and toFixed, parseInt and Number, BigInt','A tip and bill-splitter that rounds money correctly','numbers-and-maths'],
['a4','Strings and text','b','Quotes and template literals, length and indexes, slice, includes, indexOf, replaceAll, split and join, trim and padStart, upper and lower case, Unicode and emoji','A name tidier and a username generator','strings-and-text'],
['a5','Comparisons and logic','b','Comparison operators, === versus ==, truthy and falsy values, &&, || and !, short-circuiting, the ?? operator, how type coercion surprises people','A table that shows what JavaScript thinks is equal','comparisons-and-logic'],
['a6','Making decisions','b','if, else if and else, the conditional operator, switch and fall-through, guard clauses, optional chaining ?.','A grade calculator and a ticket price checker','making-decisions'],
['a7','Loops','b','while and do while, the for loop, for...of over arrays and strings, for...in and its traps, break and continue, labelled loops, avoiding endless loops','FizzBuzz, a times table and a number guessing game','loops'],
['a8','Functions','b','Function declarations and expressions, arrow functions, parameters and arguments, default and rest parameters, return, pure functions, functions as values','A small library of reusable text and maths helpers','functions'],
['a9','Arrays','b','Making arrays, indexes and length, push, pop, shift and unshift, splice and slice, includes and indexOf, looping, nested arrays, at(), copying versus sharing','A shopping list with add, remove and move','arrays'],
['a10','Objects','b','Object literals, dot and bracket access, adding and deleting properties, methods, shorthand properties, Object.keys, values and entries, nested data, references','A contact book stored as an array of objects','objects'],
]},
{id:'b',code:'B',line:'Blue line',name:'The core language',short:'Core',blurb:'The ideas that make JavaScript JavaScript: scope and closures, this, prototypes and classes, errors, collections, iterators, regular expressions and the rest of the language you need every day.',mods:[
['b1','Scope and hoisting','i','Global, function and block scope, the scope chain, shadowing, hoisting of var and functions, the temporal dead zone, strict mode','Predict-the-output puzzles, then explain each answer','scope-and-hoisting'],
['b2','Closures','i','Functions that remember, counters and private state, function factories, closures in loops, memoisation, once(), how closures keep memory alive','A memoiser and a rate-limited button handler','closures'],
['b3','The this keyword','i','How this is decided by the call, methods, lost this in callbacks, call, apply and bind, arrow functions and this, this in classes and event handlers','Fix five broken callbacks that lost their this','this-keyword'],
['b4','Array methods','i','forEach, map, filter, reduce, find and findIndex, some and every, sort with a compare function, flat and flatMap, toSorted and the non-mutating methods, chaining','A sales report built from raw orders in one chain','array-methods'],
['b5','Destructuring and spread','i','Array and object destructuring, defaults and renaming, nested patterns, rest elements, spread into arrays, objects and calls, swapping, options objects','A settings merger with defaults and overrides','destructuring-and-spread'],
['b6','Objects in depth','i','Computed keys, getters and setters, property descriptors, Object.freeze and seal, shallow and deep copies, Object.assign, Object.fromEntries, comparing objects','A read-only config object with validation','objects-in-depth'],
['b7','Prototypes','a','The prototype chain, Object.create, __proto__ versus prototype, constructor functions and new, how method lookup works, own versus inherited properties','Build inheritance by hand without class','prototypes'],
['b8','Classes','i','class syntax, constructors, methods, fields, private # members, static members, getters, extends and super, instanceof, composition over inheritance','A bank account and a shape hierarchy','classes'],
['b9','Errors and exceptions','i','throw, try, catch and finally, the Error types, custom error classes, error.cause, validating input, failing fast, stack traces','A form parser that reports every problem clearly','errors-and-exceptions'],
['b10','Maps and sets','i','Map versus object, Set and its new methods (union, intersection, difference), WeakMap and WeakSet, WeakRef, counting and grouping, Object.groupBy','A word counter and a tag system','maps-and-sets'],
['b11','Iterators and generators','a','The iteration protocol, Symbol.iterator, making objects iterable, generator functions and yield, infinite sequences, iterator helpers, delegation with yield*','A range() function and a lazy data pipeline','iterators-and-generators'],
['b12','Symbols','a','Making symbols, symbols as hidden keys, Symbol.for, well-known symbols such as Symbol.iterator, Symbol.toPrimitive and Symbol.toStringTag','An object that prints and compares itself nicely','symbols'],
['b13','Dates, times and Intl','i','Date and its traps, time zones and UTC, timestamps, formatting with Intl.DateTimeFormat, numbers and money with Intl.NumberFormat, plural rules, relative time, the Temporal API','A countdown and a price list for three countries','dates-and-intl'],
['b14','Regular expressions','i','Literals and RegExp, character classes, quantifiers, anchors, groups and named groups, flags, test, match, matchAll and replace with functions, lookarounds, avoiding catastrophic backtracking','An email checker, a log parser and a template filler','regular-expressions'],
['b15','JSON and copying data','b','JSON.stringify and JSON.parse, replacers and revivers, what JSON cannot hold, dates in JSON, structuredClone, deep equality','Save and load a game state as JSON','json-and-copying'],
]},
{id:'c',code:'G',line:'Green line',name:'Async JavaScript',short:'Async',blurb:'How one thread does many things at once: the event loop, callbacks, promises, async and await, fetching data from the web, streams and workers.',mods:[
['c1','The event loop','i','One thread, the call stack, the task queue and the microtask queue, why setTimeout(0) is not immediate, rendering between tasks, blocking the page','A step-by-step event loop you can watch','event-loop'],
['c2','Callbacks and timers','i','Callbacks, setTimeout and setInterval, clearing timers, callback hell, error-first callbacks in Node, debounce and throttle','A typing indicator with debounce','callbacks-and-timers'],
['c3','Promises','i','What a promise is, pending, fulfilled and rejected, then, catch and finally, chaining, returning promises, wrapping callbacks, Promise.withResolvers','Turn callback code into a promise chain','promises'],
['c4','async and await','i','async functions, await, try and catch with await, running in sequence or in parallel, top-level await, async loops, common mistakes','A step-by-step loader with progress messages','async-await'],
['c5','Concurrency patterns','a','Promise.all, allSettled, race and any, timeouts, retries with backoff, limiting how many run at once, cancelling with AbortController, queues','A download manager that runs three at a time and retries','concurrency-patterns'],
['c6','fetch and HTTP','i','HTTP in a nutshell, fetch, response status and errors, JSON APIs, headers, POST requests, CORS explained, loading and error states, caching','A live search over a public API','fetch-and-http'],
['c7','Async iteration and streams','a','for await...of, async generators, ReadableStream, reading a response bit by bit, TextDecoderStream, backpressure in plain words','A progress bar for a big download','async-iteration-and-streams'],
['c8','Web Workers','a','Why heavy work freezes the page, dedicated workers, postMessage and transfer, module workers, SharedArrayBuffer and Atomics in brief, worker pools','Move a slow calculation off the page','web-workers'],
]},
{id:'d',code:'O',line:'Orange line',name:'The browser and the DOM',short:'Browser',blurb:'JavaScript in a web page: finding and changing elements, events, forms, styles, storage, the browser\'s APIs, drawing on a canvas, accessibility and speed. Every lab here runs a real page.',mods:[
['d1','How a page loads','b','HTML, CSS and JavaScript together, the DOM tree, where to put script tags, defer, async and type=module, DOMContentLoaded and load, the window object','A page that reports each loading stage','how-a-page-loads'],
['d2','Finding and changing elements','b','querySelector and querySelectorAll, textContent versus innerHTML, attributes and dataset, classList, walking the tree, live and static lists','A page whose headings get numbered automatically','finding-and-changing-elements'],
['d3','Building elements','i','createElement, append and prepend, removing and replacing, DocumentFragment, template elements, rendering a list from data, why innerHTML with user text is dangerous','A product list rendered from an array, safely','building-elements'],
['d4','Events','b','addEventListener, the event object, click, input, key and pointer events, bubbling and capturing, event delegation, preventDefault and stopPropagation, removing listeners, custom events','A to-do list driven by one delegated listener','events'],
['d5','Forms and input','i','Reading form values, FormData, input versus change, built-in validation and the Constraint Validation API, custom messages, submit handling, select, checkbox and radio','A sign-up form with friendly live validation','forms-and-input'],
['d6','Styles and animation','i','The style property, classes over inline styles, getComputedStyle, CSS custom properties from JavaScript, transitions, requestAnimationFrame, the Web Animations API, prefers-reduced-motion','A theme switcher and a smooth animated counter','styles-and-animation'],
['d7','Storing data in the browser','i','localStorage and sessionStorage, storing JSON, the storage event, cookies, IndexedDB in brief, the Cache API, what not to store','A notes app that survives a reload','browser-storage'],
['d8','Browser APIs','i','URL and URLSearchParams, the History API, the Clipboard API, IntersectionObserver, ResizeObserver, MutationObserver, geolocation and permissions, the Page Visibility API','Infinite scroll and a shareable filter URL','browser-apis'],
['d9','Canvas and games','i','The 2D canvas, drawing shapes, text and images, coordinates and transforms, a game loop with requestAnimationFrame, keyboard input, collisions, high-DPI screens','A bouncing ball and a small paddle game','canvas-and-games'],
['d10','Accessibility with JavaScript','i','Semantic elements first, focus management, keyboard support, ARIA roles and states, live regions, accessible dialogs and menus, testing with a screen reader','An accessible tab panel and modal dialog','accessibility'],
['d11','Browser performance','a','The rendering pipeline, layout thrashing, debouncing scroll and input, passive listeners, lazy loading, measuring with the Performance panel, Core Web Vitals','Find and fix a janky scroll handler','browser-performance'],
]},
{id:'e',code:'P',line:'Purple line',name:'Modules and tooling',short:'Tooling',blurb:'How real projects are put together: modules, npm, bundlers, linters, tests, debugging and keeping your code and users safe.',mods:[
['e1','Modules','i','import and export, default versus named exports, module scope, dynamic import(), import maps, ES modules versus CommonJS, circular imports','Split a single-file app into tidy modules','modules'],
['e2','npm and packages','i','Node and npm, package.json, installing and removing packages, dependencies and devDependencies, semantic versioning, lock files, npm scripts, npx, choosing safe packages','A project set up from npm init to npm run','npm-and-packages'],
['e3','Bundlers and Vite','i','Why we bundle, what a bundler does (resolve, transform, tree-shake, minify), Vite\'s dev server and build, esbuild and Rollup, environment variables, source maps','A Vite project with an optimised production build','bundlers-and-vite'],
['e4','Linting and formatting','b','Why linters catch bugs, ESLint flat config, useful rules, Prettier, editor setup, Git hooks, keeping a team consistent','A project that lints and formats on every save','linting-and-formatting'],
['e5','Testing','i','Why test, unit tests with Vitest and node:test, expect and matchers, test-driven development, mocks, fakes and spies, testing async code, coverage, testing the DOM','A tested utility library built test-first','testing'],
['e6','Debugging','b','Reading error messages and stack traces, console methods beyond log, breakpoints and stepping in DevTools, watch expressions, debugging Node, debugging async code, a method for any bug','Hunt down five planted bugs','debugging'],
['e7','Security for JavaScript developers','a','Cross-site scripting and how to prevent it, Content Security Policy, CSRF, prototype pollution, eval and friends, secrets in front-end code, supply-chain attacks and npm audit','Attack and then fix a deliberately unsafe comment box','security'],
]},
{id:'f',code:'K',line:'Pink line',name:'Going deeper',short:'Deeper',blurb:'The language underneath and the patterns on top: the newest features, functional style, proxies, binary data, memory, how engines run your code, design patterns and web components.',mods:[
['f1','Modern JavaScript','i','A tour of ES2015 to ES2025: optional chaining, ??, logical assignment, at(), Object.hasOwn, structuredClone, toSorted and friends, Object.groupBy, Set methods, iterator helpers, Promise.withResolvers, RegExp v flag','Modernise an old piece of ES5 code','modern-javascript'],
['f2','Functional programming','a','Pure functions and side effects, immutability, higher-order functions, composition and pipe, currying and partial application, point-free style, when not to be functional','A pipeline of small functions that cleans messy data','functional-programming'],
['f3','Proxy and Reflect','a','Proxies and traps, get, set, has and deleteProperty, Reflect, validation, default values, observable objects, how frameworks use proxies for reactivity','An object that tells you whenever it changes','proxy-and-reflect'],
['f4','Binary data','a','ArrayBuffer, typed arrays, DataView and byte order, TextEncoder and TextDecoder, Blob and File, base64, reading a file\'s bytes','Read the size of a PNG image from its bytes','binary-data'],
['f5','Memory and garbage collection','a','Stack and heap in JavaScript, reachability, mark and sweep, generational collection, common leaks (listeners, timers, closures, caches), WeakMap and FinalizationRegistry, heap snapshots','Find a leak in a single-page app','memory-and-gc'],
['f6','How engines run JavaScript','a','Parsing, bytecode and the interpreter, JIT compilers, hidden classes and inline caches, deoptimisation, why monomorphic code is faster, V8, SpiderMonkey and JavaScriptCore','Measure the cost of changing an object\'s shape','how-engines-work'],
['f7','Design patterns','a','Module, factory, singleton, observer and pub/sub, strategy, decorator, command and undo, dependency injection, state machines','An undo and redo system with commands','design-patterns'],
['f8','Web Components','a','Custom elements and their lifecycle, attributes and properties, shadow DOM and scoped styles, slots, templates, form-associated elements, when to use them','A reusable star-rating element','web-components'],
]},
{id:'t',code:'T',line:'Teal line',name:'TypeScript',short:'TypeScript',blurb:'JavaScript with types. Find mistakes before you run your code, describe your data, and work faster in big projects. Labs here check your types in the browser.',mods:[
['t1','Why TypeScript','i','What types catch, how TypeScript compiles to JavaScript, the playground, installing tsc, type annotations and inference, any versus unknown, reading type errors','Add types to a small script and fix what it finds','why-typescript'],
['t2','Everyday types','i','Primitives, arrays and tuples, object types, optional and readonly properties, union and literal types, narrowing with typeof, in and equality, type aliases and interfaces','Model a shop\'s products and orders','everyday-types'],
['t3','Functions and classes in TypeScript','i','Typing parameters and returns, optional and default parameters, overloads, void and never, function types, classes with access modifiers, abstract classes, implementing interfaces','A typed event emitter','typescript-functions-and-classes'],
['t4','Generics','a','Generic functions, constraints with extends, generic interfaces and classes, default type parameters, keyof, typing a generic data store','A type-safe cache and result type','generics'],
['t5','Advanced types','a','Discriminated unions and exhaustive checks, mapped types, conditional types and infer, template literal types, utility types such as Partial, Pick, Omit and Record, satisfies','A state machine the compiler checks for you','advanced-types'],
['t6','TypeScript in real projects','a','tsconfig and strict mode, declaration files and @types, typing third-party code, migrating JavaScript step by step, JSDoc types, running TypeScript in Node, type-checking in CI','Migrate a small JavaScript project to strict TypeScript','typescript-in-projects'],
]},
{id:'n',code:'N',line:'Brown line',name:'Node.js and the back end',short:'Node',blurb:'JavaScript on the server: files, streams, HTTP, Express, databases, logins, real-time messages, command-line tools and putting an app online.',mods:[
['n1','Node.js basics','i','What Node is, installing and versions, the REPL, running files, process and argv, environment variables, globals, ES modules and CommonJS in Node, the built-in modules','A script that greets you and reads its arguments','node-basics'],
['n2','Files and paths','i','fs/promises, reading and writing files, JSON files, directories, path and URL helpers, __dirname in ES modules, watching files, handling errors','A tool that sorts a folder of files by type','files-and-paths'],
['n3','Events and streams in Node','a','EventEmitter, readable, writable and transform streams, pipeline, processing big files line by line, backpressure','A log analyser that reads a huge file with little memory','node-events-and-streams'],
['n4','An HTTP server from scratch','i','The http module, requests and responses, status codes and headers, routing by hand, serving files, reading a request body, JSON APIs','A tiny web server with three routes','http-server'],
['n5','Express','i','Routes and parameters, middleware and its order, express.json, serving static files, routers, error-handling middleware, a REST API design, validating input','A REST API for a book list','express'],
['n6','Databases from Node','i','Connecting to SQLite, PostgreSQL and MongoDB, parameterised queries, connection pools, an ORM or query builder (Prisma, Drizzle, Mongoose), migrations','The book API saved in a real database','node-databases'],
['n7','Logins and API security','a','Hashing passwords with bcrypt or argon2, sessions and cookies, JSON Web Tokens and their pitfalls, OAuth sign-in in brief, rate limiting, CORS, helmet, input validation with zod','Sign-up and log-in for the book API','auth-and-api-security'],
['n8','Real-time with WebSockets','a','Polling, server-sent events and WebSockets compared, the ws library, broadcasting, rooms, reconnecting, Socket.IO in brief','A live chat room','websockets'],
['n9','Command-line tools','i','Parsing arguments with util.parseArgs, reading input, colours and spinners, exit codes, the bin field and npx, publishing to npm','A to-do app for the terminal','cli-tools'],
['n10','Deploying Node apps','a','Configuration and secrets, production settings, logging, process managers, Docker in brief, hosting options (Render, Railway, Fly.io, a VPS, serverless), health checks','The book API online with a custom domain plan','deploying-node'],
]},
{id:'r',code:'S',line:'Silver line',name:'Frameworks',short:'Frameworks',blurb:'Why frameworks exist and how the big ones work: you build a tiny one yourself, then learn React, look at Vue and Svelte, full-stack frameworks, and apps for desktop and phones.',mods:[
['r1','Why frameworks','i','Keeping the page in step with data, state and rendering, components, a virtual DOM versus fine-grained signals, building a tiny reactive framework yourself','A 60-line framework that powers a counter and a list','why-frameworks'],
['r2','React basics','i','Components, JSX, props, state with useState, rendering lists with keys, handling events, conditional rendering, lifting state up, a Vite React project','A product filter in React','react-basics'],
['r3','React effects and data','a','useEffect and its dependency list, fetching data, loading and error states, custom hooks, useRef, useMemo and useCallback, context, when you need a state library','A React app that loads, caches and searches an API','react-effects-and-data'],
['r4','Vue and Svelte','i','The same small app written in Vue and Svelte, templates, reactivity, single-file components, how each compares with React, choosing one','A counter and to-do list in both','vue-and-svelte'],
['r5','Full-stack frameworks','a','Server-side rendering, static generation and hydration, file-based routing, server components and actions in Next.js, Nuxt, SvelteKit, Astro and islands','A blog with pages built on the server','full-stack-frameworks'],
['r6','Desktop and mobile apps','a','Progressive web apps and service workers, Electron and Tauri for desktop, React Native and Capacitor for phones, what each costs you','An installable offline app','desktop-and-mobile'],
]},
{id:'x',code:'Y',line:'Yellow line',name:'Capstone projects',short:'Capstones',blurb:'Bigger builds that bring the lines together, from a browser to-do app and a canvas game to a full-stack notes app, and a final project where you build promises and a reactive store yourself.',mods:[
['x1','Capstone: a to-do app','i','Plain JavaScript and the DOM, data in an array as the single source of truth, rendering, delegated events, filters, editing, localStorage, keyboard support','A complete to-do app with filters that survives a reload','capstone-todo'],
['x2','Capstone: a browser game','i','A canvas game with a fixed-step game loop, input, sprites, collisions, levels, score and high score, sound, pause and resume','A brick-breaker game with levels','capstone-game'],
['x3','Capstone: a weather dashboard','i','fetch from a real public API, async and await, loading and error states, caching, debounced search, geolocation, charts drawn on a canvas','A weather dashboard for any city','capstone-weather'],
['x4','Capstone: a tested REST API','a','Node and Express, a layered design, validation, a SQLite database, errors, logging, automated tests for every route','A notes API with a full test suite','capstone-api'],
['x5','Capstone: a full-stack notes app','a','A React front end and the notes API, sign-in, optimistic updates, deployment of both halves','The notes app online, end to end','capstone-fullstack'],
['x6','Capstone: build it yourself','a','Your own EventEmitter, a Promise that passes the important parts of the spec, a reactive store with subscriptions, and a tiny test runner to prove them','Four small libraries that explain the big ones','capstone-build-it-yourself'],
]},
];

// A module's lesson counts as ready when its .mdx file exists.
const files = import.meta.glob('../pages/lessons/*.mdx');
const exists = (slug) => !!files[`../pages/lessons/${slug}.mdx`];

export const ALL = T.flatMap((t) => t.mods.map((m) => ({ id: m[0], track: t.id, title: m[1], lv: m[2], topics: m[3], build: m[4], lesson: m[5] && exists(m[5]) ? m[5] : null, slug: m[5] })));
export const byId = Object.fromEntries(ALL.map((m) => [m.id, m]));
// station code: the line's letter and the station number, e.g. R4, B12
export const label = (id) => { const m = byId[id]; if (!m) return id; const t = T.find((x) => x.id === m.track); return `${t.code}${id.slice(1)}`; };
