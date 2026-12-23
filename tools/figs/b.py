# Figures for the Blue line (b1-b15). Run: python3 tools/figs/b.py
from svg import Fig

# b1: nested scopes
f = Fig(900, 360)
f.text(20, 28, 'Scopes nest like boxes. Code looks outward, never inward.', size=16, weight=700, mono=False)
f.rect(20, 50, 860, 290, fill='b', stroke='b', op=.05, r=14, sw=2); f.text(36, 74, 'global scope:  const app = "Loop"', size=14, weight=700)
f.rect(50, 90, 800, 230, fill='b', stroke='b', op=.08, r=12, sw=2); f.text(66, 114, 'function scope: function start(user) { let count = 0;', size=14, weight=700)
f.rect(80, 130, 470, 170, fill='b', stroke='b', op=.12, r=10, sw=2); f.text(96, 154, 'block scope: if (user) { const msg = "hi"; ... }', size=14, weight=700)
f.lines(96, 186, ['inside here you can see:', '  msg, count, user, app'], size=13)
f.lines(580, 160, ['here (outside the if):', '  count, user, app', '  msg → ReferenceError'], size=13)
f.arrow(330, 236, 330, 300, stroke='ok', sw=2); f.note(340, 270, 'lookups go outward', size=13, fill='ok')
f.save('b1-scopes')

# b2: closure keeps its environment
f = Fig(900, 330)
f.text(20, 28, 'A closure: a function plus the variables it was born next to', size=16, weight=700, mono=False)
f.rect(40, 70, 330, 160, fill='b', stroke='b', op=.08, r=12, sw=2)
f.lines(56, 100, ['function makeCounter() {', '  let count = 0;', '  return () => ++count;', '}', 'const next = makeCounter();'], size=13, gap=22)
f.rect(500, 70, 360, 70, fill='c', stroke='c', op=.12, r=12, sw=2); f.text(520, 100, 'next', size=16, weight=700); f.text(520, 124, 'the arrow function  () => ++count', size=12, fill='mute')
f.rect(560, 180, 240, 70, fill='d', stroke='d', op=.14, r=12, sw=2); f.text(580, 210, 'its backpack', size=14, weight=700, mono=False); f.text(580, 234, 'count: 0 → 1 → 2 …', size=13)
f.path('M680 140 L680 178', stroke='ink', sw=2, arrow=True)
f.note(40, 280, 'makeCounter has finished, but count lives on: next still holds on to it.', size=14)
f.note(40, 304, 'Each call to makeCounter() packs a new backpack with its own count.', size=14, fill='mute')
f.save('b2-closure')

# b3: this decided by call
f = Fig(900, 320)
f.text(20, 28, 'this is decided by how a function is called, not where it is written', size=16, weight=700, mono=False)
rows = [('user.greet()', 'user', 'called with a dot: this is the object before the dot', 'ok'),
        ('const g = user.greet; g()', 'undefined', 'called bare: no object, so no this (strict mode)', 'bad'),
        ('user.greet.call(admin)', 'admin', 'call, apply and bind set this yourself', 'b'),
        ('new User()', 'the new object', 'new makes a fresh object and uses it as this', 'e'),
        ('() => this', 'outer this', 'arrow functions borrow this from around them', 'd')]
for i, (code, t, why, col) in enumerate(rows):
    y = 60 + i * 50
    f.rect(20, y, 300, 38, fill='panel', stroke='line', r=6); f.text(32, y + 25, code, size=13)
    f.rect(340, y, 150, 38, fill=col, stroke=col, op=.14, r=6); f.text(415, y + 25, t, size=13, anchor='middle', weight=700)
    f.text(510, y + 25, why, size=12.5, fill='mute', mono=False)
f.save('b3-this')

# b4: map filter reduce
f = Fig(900, 300)
f.text(20, 28, 'map changes each item, filter keeps some, reduce boils them down to one', size=16, weight=700, mono=False)
f.cells(30, 70, ['1', '2', '3', '4', '5'], w=50, h=42, col='b', size=16)
f.text(300, 97, '.map(n => n * 10)', size=14); f.cells(470, 70, ['10', '20', '30', '40', '50'], w=50, h=42, col='c', size=15)
f.cells(30, 140, ['1', '2', '3', '4', '5'], w=50, h=42, col='b', size=16)
f.text(300, 167, '.filter(n => n % 2)', size=14); f.cells(470, 140, ['1', '3', '5'], w=50, h=42, col='d', size=16)
f.cells(30, 210, ['1', '2', '3', '4', '5'], w=50, h=42, col='b', size=16)
f.text(300, 237, '.reduce((sum, n) => sum + n, 0)', size=14); f.cells(570, 210, ['15'], w=60, h=42, col='e', size=16)
f.note(30, 290, 'None of them change the original array; each returns something new.', size=14)
f.save('b4-mapfilterreduce')

# b5: destructuring
f = Fig(900, 300)
f.text(20, 28, 'Destructuring unpacks values into variables by position or by name', size=16, weight=700, mono=False)
f.text(30, 80, 'const [first, , third, ...rest] = ["a", "b", "c", "d", "e"];', size=14)
f.cells(110, 100, ['"a"', '"b"', '"c"', '"d"', '"e"'], w=70, h=36, col='b', size=14)
for (x, lbl) in [(145, 'first'), (285, 'third'), (390, 'rest = ["d", "e"]')]:
    f.text(x, 160, lbl, size=13, anchor='middle', fill='acc', weight=700)
f.text(30, 210, 'const { name, city: town = "?" } = { name: "Maya", age: 30 };', size=14)
f.note(30, 244, 'name is "Maya"; there is no city, so town gets the default "?"; age is simply ignored.', size=14)
f.note(30, 276, 'Spread (...) does the opposite: it unpacks an array or object into a new one.', size=14, fill='mute')
f.save('b5-destructure')

# b6: property descriptor
f = Fig(900, 300)
f.text(20, 28, 'Every property has hidden settings: its descriptor', size=16, weight=700, mono=False)
f.rect(30, 60, 260, 200, fill='b', stroke='b', op=.08, r=12, sw=2); f.text(50, 92, 'product', size=16, weight=700)
f.lines(50, 124, ['name: "Tea"', 'price: 120', 'get label()'], size=14, gap=30)
f.rect(360, 60, 500, 200, fill='panel', stroke='line', r=12)
f.text(380, 92, 'Object.getOwnPropertyDescriptor(product, "price")', size=13, weight=700)
f.lines(400, 128, ['value: 120', 'writable: true       can it be changed?', 'enumerable: true     shows up in loops and keys?', 'configurable: true   can it be deleted or reconfigured?'], size=13, gap=28)
f.arrow(292, 155, 356, 155, stroke='ink', sw=2)
f.note(30, 290, 'Object.freeze sets writable and configurable to false on every property.', size=14)
f.save('b6-descriptor')

# b7: prototype chain
f = Fig(900, 330)
f.text(20, 28, 'Missing a property? JavaScript asks the prototype, then its prototype...', size=16, weight=700, mono=False)
boxes = [('rex', ['name: "Rex"'], 'e'), ('Dog.prototype', ['bark()'], 'b'), ('Animal.prototype', ['eat()'], 'c'), ('Object.prototype', ['toString()', 'hasOwnProperty()'], 'r')]
for i, (t, rows, col) in enumerate(boxes):
    x = 20 + i * 220
    f.rect(x, 70, 190, 130, fill=col, stroke=col, op=.1, r=12, sw=2); f.text(x + 14, 98, t, size=14, weight=700)
    f.lines(x + 14, 128, rows, size=13, gap=22)
    if i < 3: f.arrow(x + 190, 135, x + 218, 135, stroke='ink', sw=2); f.text(x + 192, 125, '[[Prototype]]', size=9, fill='mute')
f.text(830, 140, '→ null', size=14, fill='mute')
f.note(20, 250, 'rex.bark()  →  not on rex  →  found on Dog.prototype.', size=14)
f.note(20, 276, 'rex.toString()  →  three hops up, found on Object.prototype.', size=14)
f.note(20, 302, 'rex.fly()  →  reaches null: undefined, so calling it is a TypeError.', size=14, fill='bad')
f.save('b7-chain')

# b8: class anatomy
f = Fig(900, 340)
f.text(20, 28, 'The parts of a class', size=16, weight=700, mono=False)
code = ['class Account extends Base {', '  static count = 0;', '  #balance = 0;', '  owner;', '', '  constructor(owner) {', '    super();', '    this.owner = owner;', '  }', '  deposit(n) { this.#balance += n; }', '  get balance() { return this.#balance; }', '}']
f.lines(30, 64, code, size=14, gap=22)
notes = [(64, 'inherits from Base'), (86, 'belongs to the class itself'), (108, 'private: only code inside can see it'), (130, 'a public field on every object'), (196, 'runs when you write new Account("Ayesha")'), (218, 'must call the parent constructor first'), (262, 'a method, shared by all accounts'), (284, 'a getter: read it like a property')]
for y, t in notes:
    f.note(480, y, '← ' + t, size=13)
f.save('b8-class')

# b9: throw unwinds to catch
f = Fig(900, 320)
f.text(20, 28, 'throw jumps out of every function until a catch is found', size=16, weight=700, mono=False)
stack = [('main()', 'try { load(); } catch (e) { ... }', 'c'), ('load()', 'parse(text);', 'b'), ('parse(text)', 'throw new SyntaxError("bad")', 'bad')]
for i, (n, c, col) in enumerate(stack):
    y = 230 - i * 64
    f.rect(60, y, 480, 52, fill=col, stroke=col, op=.12, r=8, sw=2); f.text(76, y + 22, n, size=14, weight=700); f.text(76, y + 42, c, size=12.5, fill='mute')
f.path('M560 128 C 700 128, 700 256, 560 256', stroke='bad', sw=2.5, arrow=True)
f.note(620, 180, 'skips the rest', size=13, fill='bad'); f.note(620, 198, 'of load()', size=13, fill='bad')
f.note(60, 304, 'No catch anywhere? The error reaches the top: "Uncaught SyntaxError: bad".', size=14)
f.save('b9-throw')

# b10: map vs object
f = Fig(900, 300)
f.text(20, 28, 'Map: any value as a key, kept in order. Set: each value once.', size=16, weight=700, mono=False)
f.rect(30, 60, 400, 200, fill='b', stroke='b', op=.08, r=12, sw=2); f.text(50, 90, 'new Map()', size=15, weight=700)
for i, (k, v) in enumerate([('"tea"', '3'), ('42', '"answer"'), ('userObj', '{ visits: 7 }'), ('true', '"yes"')]):
    f.rect(50, 105 + i * 36, 140, 28, fill='panel', stroke='line', r=4); f.text(120, 124 + i * 36, k, size=13, anchor='middle')
    f.text(200, 124 + i * 36, '=>', size=13); f.rect(230, 105 + i * 36, 180, 28, fill='panel', stroke='line', r=4); f.text(320, 124 + i * 36, v, size=13, anchor='middle')
f.rect(470, 60, 400, 200, fill='c', stroke='c', op=.08, r=12, sw=2); f.text(490, 90, 'new Set(["a", "b", "a", "c", "b"])', size=14, weight=700)
for i, v in enumerate(['"a"', '"b"', '"c"']):
    f.circle(560 + i * 110, 170, 36, fill='panel', stroke='c', sw=3); f.text(560 + i * 110, 176, v, size=15, anchor='middle')
f.note(490, 240, 'duplicates dropped, order kept', size=13)
f.save('b10-mapset')

# b11: generator pause and resume
f = Fig(900, 300)
f.text(20, 28, 'A generator pauses at each yield and resumes when asked for the next value', size=16, weight=700, mono=False)
f.lines(30, 70, ['function* count() {', '  yield 1;', '  yield 2;', '  return "done";', '}'], size=14, gap=24)
calls = [('it.next()', '{ value: 1, done: false }'), ('it.next()', '{ value: 2, done: false }'), ('it.next()', '{ value: "done", done: true }'), ('it.next()', '{ value: undefined, done: true }')]
for i, (c, r) in enumerate(calls):
    y = 64 + i * 46
    f.rect(330, y, 110, 32, fill='b', stroke='b', op=.12, r=6); f.text(385, y + 21, c, size=13, anchor='middle')
    f.arrow(440, y + 16, 480, y + 16, stroke='ink'); f.text(490, y + 21, r, size=13)
f.note(30, 270, 'for...of and spread [...it] call next() for you until done is true.', size=14)
f.save('b11-generator')

# b12: symbols as hidden keys
f = Fig(900, 260)
f.text(20, 28, 'A symbol is a key that can never clash with any other key', size=16, weight=700, mono=False)
f.rect(30, 60, 420, 150, fill='b', stroke='b', op=.08, r=12, sw=2)
f.lines(50, 92, ['const id = Symbol("id");', 'const user = { name: "Rafi", [id]: 17 };', '', 'Object.keys(user)     → ["name"]', 'JSON.stringify(user)  → {"name":"Rafi"}'], size=13, gap=22)
f.rect(480, 60, 390, 150, fill='e', stroke='e', op=.08, r=12, sw=2)
f.text(500, 92, 'well-known symbols: hooks into the language', size=13, weight=700, mono=False)
f.lines(500, 122, ['Symbol.iterator      for...of', 'Symbol.toPrimitive   + and ${}', 'Symbol.toStringTag   [object …]', 'Symbol.asyncIterator for await'], size=13, gap=22)
f.note(30, 244, 'Symbol("id") !== Symbol("id"): every call makes a brand-new, unique value.', size=14)
f.save('b12-symbols')

# b13: one instant, many local times
f = Fig(900, 300)
f.text(20, 28, 'A Date is one moment. Time zones only change how it is shown.', size=16, weight=700, mono=False)
f.rect(300, 60, 300, 60, fill='x', stroke='ink', op=.25, r=10, sw=2); f.text(450, 88, '1798037400000 ms', size=15, anchor='middle', weight=700); f.text(450, 108, 'since 1 Jan 1970 UTC', size=11, anchor='middle', fill='mute')
zones = [('UTC', '2026-12-23 14:50'), ('Asia/Dhaka', '23 Dec, 20:50'), ('Europe/London', '23 Dec, 14:50'), ('America/New_York', '23 Dec, 09:50')]
for i, (z, t) in enumerate(zones):
    x = 30 + i * 215
    f.rect(x, 170, 200, 70, fill='b', stroke='b', op=.1, r=10, sw=2); f.text(x + 100, 198, z, size=13, anchor='middle', weight=700); f.text(x + 100, 222, t, size=13, anchor='middle')
    f.line(450, 120, x + 100, 168, stroke='mute', dash='4 4')
f.note(30, 280, 'Store and send times in UTC (or as a timestamp). Format for people with Intl.DateTimeFormat.', size=14)
f.save('b13-timezones')

# b14: regex anatomy
f = Fig(900, 300)
f.text(20, 28, 'Reading a regular expression piece by piece', size=16, weight=700, mono=False)
parts = [('/^', 'start', 'r'), ('(?<user>[\\w.]+)', 'name group: letters, digits, _ or . one or more', 'b'), ('@', 'a literal @', 'r'), ('(?<domain>[\\w-]+\\.[a-z]{2,})', 'name group: word, a dot, 2+ letters', 'c'), ('$/i', 'end · i = ignore case', 'r')]
x = 30
for code, why, col in parts:
    w = len(code) * 10 + 20
    f.rect(x, 60, w, 40, fill=col, stroke=col, op=.14, r=6); f.text(x + w / 2, 86, code, size=15, anchor='middle', weight=700)
    x += w + 6
for i, (code, why, col) in enumerate(parts):
    f.text(30, 140 + i * 26, code + '   ' + why, size=13, fill='mute')
f.note(30, 285, '"maya.c@example.com".match(re).groups  →  { user: "maya.c", domain: "example.com" }', size=14)
f.save('b14-regex')

# b15: shallow vs deep copy
f = Fig(900, 320)
f.text(20, 28, 'A shallow copy shares nested objects. A deep copy copies everything.', size=16, weight=700, mono=False)
def obj(x, y, label, col):
    f.rect(x, y, 170, 80, fill=col, stroke=col, op=.1, r=10, sw=2); f.text(x + 12, y + 24, label, size=13, weight=700); f.text(x + 12, y + 50, 'name: "Save 1"', size=12); f.text(x + 12, y + 68, 'player: ●', size=12)
obj(30, 70, 'game', 'b'); obj(30, 190, '{ ...game }', 'd')
f.rect(300, 130, 150, 60, fill='c', stroke='c', op=.12, r=10, sw=2); f.text(375, 165, '{ hp: 100 }', size=13, anchor='middle')
f.arrow(150, 135, 298, 155, stroke='ink', sw=2); f.arrow(150, 255, 298, 175, stroke='ink', sw=2)
f.note(30, 300, 'shallow: both point at one player', size=13, fill='bad')
obj(520, 70, 'game', 'b'); obj(520, 190, 'structuredClone(game)', 'e')
f.rect(740, 80, 130, 50, fill='c', stroke='c', op=.12, r=10, sw=2); f.text(805, 110, '{ hp: 100 }', size=13, anchor='middle')
f.rect(740, 200, 130, 50, fill='c', stroke='c', op=.12, r=10, sw=2); f.text(805, 230, '{ hp: 100 }', size=13, anchor='middle')
f.arrow(640, 135, 738, 110, stroke='ink', sw=2); f.arrow(640, 255, 738, 230, stroke='ink', sw=2)
f.note(520, 300, 'deep: each has its own player', size=13, fill='ok')
f.save('b15-copies')
