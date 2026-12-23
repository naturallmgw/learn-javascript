# Figures for the Red line (a2-a10). Run: python3 tools/figs/a.py
from svg import Fig

# a2: variables are labelled boxes
f = Fig(900, 330)
f.text(20, 28, 'A variable is a name stuck on a box that holds a value', size=16, weight=700, mono=False)
def box(x, y, name, val, kind, col, locked=False):
    f.rect(x, y + 30, 190, 90, fill=col, stroke=col, op=.12, r=10, sw=2)
    f.rect(x + 20, y, 150, 34, fill='panel', stroke='ink', r=6, sw=1.5)
    f.text(x + 95, y + 23, name, size=15, anchor='middle', weight=700)
    f.text(x + 95, y + 85, val, size=20, anchor='middle', weight=700)
    f.text(x + 95, y + 140, kind, size=12, anchor='middle', fill='mute', mono=False)
    if locked:
        f.rect(x + 160, y + 44, 18, 14, fill='ink', stroke='ink', r=2)
        f.path(f'M{x+163} {y+44} v-5 a6 6 0 0 1 12 0 v5', stroke='ink', sw=2)
box(30, 60, 'let score', '10', 'let: you can put a new value in later', 'a')
box(255, 60, 'const name', '"Mahin"', 'const: the label can\'t be moved', 'b', True)
box(480, 60, 'let done', 'false', 'a boolean: true or false', 'c')
box(705, 60, 'let nothing', 'undefined', 'declared, no value yet', 'r')
f.note(30, 262, 'score = 11;  works: the box gets a new value.', size=14)
f.note(30, 286, 'name = "Rafi";  TypeError: Assignment to constant variable.', size=14, fill='bad')
f.note(30, 310, 'Types: number · string · boolean · undefined · null · bigint · symbol, and object for everything else.', size=14, fill='mute')
f.save('a2-boxes')

# a3: precedence as a tree
f = Fig(900, 360)
f.text(20, 28, 'How 2 + 3 * 4 ** 2 is worked out', size=16, weight=700, mono=False)
def node(x, y, t, col='e'):
    f.circle(x, y, 24, fill='panel', stroke=col, sw=3); f.text(x, y + 6, t, size=17, anchor='middle', weight=700)
for (x1, y1, x2, y2) in [(200, 80, 120, 160), (200, 80, 290, 160), (290, 160, 220, 240), (290, 160, 370, 240), (370, 240, 320, 310), (370, 240, 420, 310)]:
    f.line(x1, y1, x2, y2, stroke='ink', sw=2)
node(200, 80, '+', 'a'); node(120, 160, '2', 'r'); node(290, 160, '*', 'b'); node(220, 240, '3', 'r'); node(370, 240, '**', 'c'); node(320, 310, '4', 'r'); node(420, 310, '2', 'r')
f.text(520, 90, 'Deepest first:', size=15, weight=700, mono=False)
f.lines(520, 122, ['1.  4 ** 2   →  16      (power first)', '2.  3 * 16   →  48      (then * / %)', '3.  2 + 48   →  50      (then + and -)'], size=15, gap=30)
f.note(520, 230, 'Brackets beat everything:', size=15)
f.text(520, 258, '(2 + 3) * 4 ** 2  →  80', size=15)
f.note(520, 312, 'When in doubt, add brackets.', size=15, fill='mute')
f.save('a3-precedence')

# a4: string indexes and slice
f = Fig(900, 250)
f.text(20, 28, 'Each character has an index, counting from 0', size=16, weight=700, mono=False)
word = 'JavaScript'
f.cells(80, 70, list(word), w=62, h=46, col='a', labels=[str(i) for i in range(10)], size=20, hi=(4, 5, 6, 7, 8, 9))
f.text(80 + 62 * 10 + 8, 100, 'length 10', size=13, fill='mute')
f.dim(80 + 62 * 4, 150, 80 + 62 * 10, 150, 'slice(4, 10) → "Script"   (up to, not including, 10)', off=34, size=13, stroke='a')
f.note(80, 222, 'word[0] is "J"  ·  word.at(-1) is "t"  ·  word[10] is undefined', size=14)
f.save('a4-indexes')

# a5: falsy values
f = Fig(900, 300)
f.text(20, 28, 'Only eight values are falsy. Everything else is truthy.', size=16, weight=700, mono=False)
f.rect(20, 50, 420, 230, fill='bad', stroke='bad', op=.08, r=12, sw=2)
f.text(40, 80, 'FALSY: act like false in an if', size=14, weight=700, fill='bad', mono=False)
fal = ['false', '0', '-0', '0n', '""   (empty string)', 'null', 'undefined', 'NaN']
f.lines(50, 112, fal[:4], size=16, gap=34); f.lines(230, 112, fal[4:], size=16, gap=34)
f.rect(460, 50, 420, 230, fill='ok', stroke='ok', op=.08, r=12, sw=2)
f.text(480, 80, 'TRUTHY: everything else, including', size=14, weight=700, fill='ok', mono=False)
tru = ['true', '1, -5, 3.14', '"0"   "false"   " "', '[]   (empty array)', '{}   (empty object)', 'Infinity', 'any function']
f.lines(490, 112, tru, size=16, gap=24)
f.save('a5-falsy')

# a6: if / else if / else flow
f = Fig(900, 330)
f.text(20, 28, 'if ... else if ... else: the first true test wins', size=16, weight=700, mono=False)
y = 70
tests = [('score >= 90', '"A"'), ('score >= 80', '"B"'), ('score >= 70', '"C"')]
for i, (t, g) in enumerate(tests):
    x = 40 + i * 210
    f.add(f'<polygon points="{x+80},{y} {x+160},{y+35} {x+80},{y+70} {x},{y+35}" fill="var(--d)" fill-opacity=".12" stroke="var(--d)" stroke-width="2"/>')
    f.text(x + 80, y + 40, t, size=13, anchor='middle', weight=700)
    f.arrow(x + 80, y + 70, x + 80, y + 150, stroke='ok', sw=2)
    f.text(x + 88, y + 115, 'true', size=12, fill='ok')
    f.box(x + 30, y + 152, 100, 40, 'grade = ' + g, col='c', size=12)
    f.arrow(x + 160, y + 35, x + 208, y + 35, stroke='bad', sw=2)
    f.text(x + 168, y + 27, 'false', size=12, fill='bad')
f.box(670, y + 10, 180, 50, 'else: grade = "F"', col='a', size=13)
f.note(40, 300, 'Order matters: test the biggest score first, or every score above 70 would get a "C".', size=14)
f.save('a6-ifelse')

# a7: anatomy of a for loop
f = Fig(900, 330)
f.text(20, 28, 'The four parts of a for loop, and the order they run in', size=16, weight=700, mono=False)
f.text(450, 72, 'for (let i = 0;   i < 3;   i++) {  body  }', size=19, anchor='middle', weight=700)
f.text(250, 98, '① start', size=13, fill='a', anchor='middle'); f.text(388, 98, '② test', size=13, fill='b', anchor='middle'); f.text(500, 98, '④ step', size=13, fill='c', anchor='middle'); f.text(605, 98, '③ body', size=13, fill='d', anchor='middle')
cx, cy = 450, 220
f.box(90, 190, 140, 50, 'i = 0', col='a', size=14)
f.box(320, 140, 120, 50, 'i < 3 ?', col='b', size=14)
f.box(560, 140, 130, 50, 'run body', col='d', size=14)
f.box(440, 250, 120, 50, 'i++', col='c', size=14)
f.arrow(230, 210, 318, 170, stroke='ink', sw=2)
f.arrow(440, 165, 558, 165, stroke='ok', sw=2); f.text(470, 157, 'true', size=12, fill='ok')
f.path('M625 190 Q625 275 562 275', stroke='ink', sw=2, arrow=True)
f.path('M440 275 Q380 275 380 192', stroke='ink', sw=2, arrow=True)
f.arrow(380, 140, 380, 108, stroke='bad', sw=2); f.text(388, 125, 'false: leave the loop', size=12, fill='bad')
f.note(720, 230, 'body runs with', size=13); f.note(720, 250, 'i = 0, 1, 2', size=13); f.note(720, 270, 'then i is 3: stop', size=13)
f.save('a7-forloop')

# a8: a function as a machine
f = Fig(900, 320)
f.text(20, 28, 'A function: give it arguments, it hands back a return value', size=16, weight=700, mono=False)
f.text(450, 70, 'function area(width, height) { return width * height; }', size=15, anchor='middle', weight=700)
f.rect(330, 110, 240, 120, fill='a', stroke='a', op=.12, r=14, sw=3)
f.text(450, 155, 'area', size=22, anchor='middle', weight=800, mono=False)
f.text(450, 182, 'width * height', size=14, anchor='middle', fill='mute')
f.text(450, 205, 'parameters: width, height', size=12, anchor='middle', fill='mute')
f.box(90, 120, 150, 44, 'width ← 4', col='b', size=14); f.box(90, 176, 150, 44, 'height ← 5', col='b', size=14)
f.arrow(240, 142, 328, 152, stroke='ink', sw=2); f.arrow(240, 198, 328, 188, stroke='ink', sw=2)
f.box(670, 146, 130, 50, 'return 20', col='c', size=15)
f.arrow(570, 170, 668, 170, stroke='ink', sw=2)
f.text(450, 275, 'const a = area(4, 5);   // a is 20', size=16, anchor='middle')
f.note(90, 108, 'arguments go in', size=13); f.note(670, 136, 'one value comes out', size=13)
f.save('a8-machine')

# a9: array cells and the ends
f = Fig(900, 290)
f.text(20, 28, 'An array is an ordered list. Index 0 is the first item.', size=16, weight=700, mono=False)
items = ['"milk"', '"eggs"', '"rice"', '"tea"']
f.cells(250, 90, items, w=100, h=50, col='a', labels=['0', '1', '2', '3'], size=15)
f.text(450, 80, 'const list = ["milk", "eggs", "rice", "tea"];   list.length is 4', size=13, anchor='middle', fill='mute')
f.arrow(160, 100, 246, 108, stroke='c', sw=2); f.text(40, 96, 'unshift(x) adds', size=13, fill='c'); f.text(40, 114, 'to the start', size=13, fill='c')
f.arrow(246, 130, 160, 138, stroke='bad', sw=2); f.text(40, 140, 'shift() takes', size=13, fill='bad'); f.text(40, 158, 'from the start', size=13, fill='bad')
f.arrow(740, 108, 654, 100, stroke='c', sw=2); f.text(750, 96, 'push(x) adds', size=13, fill='c'); f.text(750, 114, 'to the end', size=13, fill='c')
f.arrow(654, 138, 740, 130, stroke='bad', sw=2); f.text(750, 140, 'pop() takes', size=13, fill='bad'); f.text(750, 158, 'from the end', size=13, fill='bad')
f.note(250, 210, 'list[2] is "rice"  ·  list.at(-1) is "tea"  ·  list.indexOf("eggs") is 1', size=14)
f.note(250, 236, 'push and pop are fast; shift and unshift move every item along.', size=14, fill='mute')
f.save('a9-array')

# a10: two names, one object
f = Fig(900, 330)
f.text(20, 28, 'Variables hold a reference to an object, not a copy of it', size=16, weight=700, mono=False)
f.rect(40, 80, 160, 40, fill='panel', stroke='ink', r=6); f.text(120, 106, 'const a', size=15, anchor='middle', weight=700)
f.rect(40, 200, 160, 40, fill='panel', stroke='ink', r=6); f.text(120, 226, 'const b = a', size=15, anchor='middle', weight=700)
f.rect(420, 70, 330, 180, fill='d', stroke='d', op=.1, r=14, sw=2)
f.text(440, 100, 'the object (one copy, in memory)', size=12, fill='mute', mono=False)
for i, (k, v) in enumerate([('name', '"Ayesha"'), ('city', '"Dhaka"'), ('age', '19 → 20')]):
    f.rect(440, 115 + i * 42, 110, 34, fill='panel', stroke='line', r=4); f.text(495, 137 + i * 42, k, size=14, anchor='middle', weight=700)
    f.rect(556, 115 + i * 42, 174, 34, fill='panel', stroke='line', r=4); f.text(643, 137 + i * 42, v, size=14, anchor='middle')
f.arrow(200, 100, 416, 130, stroke='ink', sw=2); f.arrow(200, 220, 416, 200, stroke='ink', sw=2)
f.note(40, 290, 'b.age = 20;  then a.age is 20 too, because a and b point at the same object.', size=14)
f.note(40, 314, 'To get a separate copy: const c = { ...a };', size=14, fill='mute')
f.save('a10-reference')
