# Figures for the Teal line (t1-t6). Run: python3 tools/figs/t.py
from svg import Fig

# t1: compile
f = Fig(900, 270)
f.text(20, 28, 'TypeScript is checked, then the types are removed', size=16, weight=700, mono=False)
f.rect(30, 60, 290, 150, fill='t', stroke='t', op=.08, r=12, sw=2); f.text(46, 84, 'cart.ts', size=13, weight=700)
f.lines(46, 110, ['function total(items: Item[]): number {', '  return items.reduce(', '    (s, i) => s + i.price, 0);', '}', 'total("oops");'], size=11.5, gap=20)
f.arrow(320, 135, 390, 135, stroke='ink', sw=2.2)
f.box(395, 105, 130, 60, 'tsc', col='t', sub='type checker')
f.arrow(525, 115, 600, 85, stroke='ink', sw=2); f.arrow(525, 155, 600, 185, stroke='ink', sw=2)
f.rect(605, 50, 270, 78, fill='bad', stroke='bad', op=.07, r=10, sw=1.5)
f.lines(620, 74, ["error TS2345: Argument of type", "'string' is not assignable to", "parameter of type 'Item[]'."], size=11, gap=17, fill='bad')
f.rect(605, 145, 270, 78, fill='ok', stroke='ok', op=.07, r=10, sw=1.5)
f.lines(620, 169, ['function total(items) {', '  return items.reduce(…);', '}   // plain JavaScript'], size=11, gap=17)
f.note(30, 255, 'Types exist only while you write and build. The browser runs the plain JavaScript.', size=13)
f.save('t1-compile')

# t2: unions and narrowing
f = Fig(900, 280)
f.text(20, 28, 'A union type is a set of possibilities; narrowing removes the ones that can\'t be', size=16, weight=700, mono=False)
f.rect(30, 60, 260, 170, fill='t', stroke='t', op=.08, r=12, sw=2); f.text(46, 84, 'id: string | number', size=13, weight=700)
f.box(60, 110, 90, 44, 'string', col='b', size=12); f.box(175, 110, 90, 44, 'number', col='d', size=12)
f.arrow(290, 145, 350, 105, stroke='ink', sw=2); f.arrow(290, 145, 350, 190, stroke='ink', sw=2)
f.text(360, 90, 'if (typeof id === "string") {', size=12)
f.box(380, 100, 260, 40, 'id: string  → id.toUpperCase()', col='b', size=11.5, weight=400)
f.text(360, 178, '} else {', size=12)
f.box(380, 188, 260, 40, 'id: number  → id.toFixed(2)', col='d', size=11.5, weight=400)
f.lines(680, 100, ['narrowing works with', 'typeof, ===, in,', 'instanceof, Array.isArray', 'and your own type guards'], size=11.5, gap=19, fill='mute')
f.note(30, 268, 'Inside each branch the compiler knows exactly which kind of value you have.', size=13)
f.save('t2-narrow')

# t3: anatomy of a function type
f = Fig(900, 240)
f.text(20, 28, 'Reading a typed function', size=16, weight=700, mono=False)
parts = [('function ', 'ink'), ('greet', 'b'), ('(', 'ink'), ('name: string', 't'), (', ', 'ink'), ('times = 1', 'd'), (', ', 'ink'), ('loud?: boolean', 'e'), ('): ', 'ink'), ('string', 'a')]
x = 40
for t, col in parts:
    w = len(t) * 10.2
    if col != 'ink': f.rect(x - 2, 78, w + 4, 32, fill=col, stroke=col, op=.12, r=5)
    f.text(x, 100, t, size=17)
    x += w
labels = [(110, 'name', 'b'), (230, 'required parameter', 't'), (420, 'default: type inferred as number', 'd'), (600, 'optional: boolean | undefined', 'e'), (790, 'return type', 'a')]
for (lx, t, col) in labels:
    f.line(lx, 112, lx, 140, stroke=col, sw=1.5); f.text(lx, 158, t, size=11.5, anchor='middle', fill=col, mono=False)
f.lines(40, 200, ['type Greeter = (name: string, times?: number) => string;   // a function type'], size=12.5)
f.save('t3-signature')

# t4: generics
f = Fig(900, 260)
f.text(20, 28, 'A generic is a type with a blank to fill in', size=16, weight=700, mono=False)
f.rect(30, 60, 300, 150, fill='t', stroke='t', op=.08, r=12, sw=2)
f.lines(46, 88, ['function first<T>(list: T[]): T | undefined {', '  return list[0];', '}'], size=12, gap=22)
f.text(46, 170, 'T is decided by each call', size=12, fill='mute', mono=False)
calls = [('first([1, 2, 3])', 'T = number', 'd'), ('first(["a", "b"])', 'T = string', 'b'), ('first<User>(users)', 'T = User', 'e')]
for i, (c, t, col) in enumerate(calls):
    y = 70 + i * 52
    f.arrow(330, 135, 400, y + 18, stroke='mute', sw=1.4)
    f.box(405, y, 230, 38, c, col=col, size=12, weight=400); f.text(660, y + 24, '→ ' + t, size=12.5, weight=700)
f.note(30, 245, 'One function, fully typed for every kind of list, with no `any`.', size=13)
f.save('t4-generic')

# t5: discriminated union
f = Fig(900, 280)
f.text(20, 28, 'A discriminated union: one shared tag field tells the cases apart', size=16, weight=700, mono=False)
cases = [('status: "idle"', [], 'mute'), ('status: "loading"', ['startedAt: number'], 'b'), ('status: "success"', ['data: User[]'], 'ok'), ('status: "error"', ['message: string'], 'bad')]
for i, (tag, extra, col) in enumerate(cases):
    x = 30 + i * 215
    f.rect(x, 60, 200, 110, fill=col, stroke=col, op=.08, r=10, sw=1.8)
    f.text(x + 14, 88, tag, size=12.5, weight=700)
    for j, e in enumerate(extra): f.text(x + 14, 114 + j * 20, e, size=12)
f.lines(30, 205, ['switch (state.status) {  case "success": state.data …  // only exists here', '  default: const never: never = state;   // a missing case becomes a compile error'], size=12.5, gap=24)
f.save('t5-union')

# t6: project setup
f = Fig(900, 280)
f.text(20, 28, 'TypeScript in a real project', size=16, weight=700, mono=False)
f.box(30, 70, 200, 60, 'src/*.ts', col='t', sub='your code')
f.box(30, 160, 200, 60, 'tsconfig.json', col='e', sub='"strict": true')
f.box(330, 70, 220, 60, 'node_modules/@types', col='b', sub='types for JS packages')
f.box(330, 160, 220, 60, '*.d.ts', col='b', sub='your own declarations')
f.box(640, 70, 230, 60, 'tsc --noEmit', col='a', sub='type-check in CI')
f.box(640, 160, 230, 60, 'Vite / esbuild / Node', col='c', sub='strip types and run')
for (x1, y1, x2, y2) in [(230, 100, 328, 100), (230, 190, 328, 190), (550, 100, 638, 100), (550, 190, 638, 190), (230, 100, 638, 190)]:
    f.arrow(x1, y1, x2, y2, stroke='mute', sw=1.4)
f.note(30, 262, 'Fast tools remove types without checking them, so run tsc separately to catch errors.', size=13)
f.save('t6-project')
