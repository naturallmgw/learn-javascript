# Figures for the Green line (c1-c8). Run: python3 tools/figs/c.py
from svg import Fig

# c1: event loop
f = Fig(900, 380)
f.text(20, 28, 'The event loop: one call stack, two queues', size=16, weight=700, mono=False)
f.rect(30, 60, 200, 290, fill='b', stroke='b', op=.08, r=12, sw=2); f.text(130, 86, 'Call stack', size=15, anchor='middle', weight=700, mono=False)
for i, t in enumerate(['main()', 'handleClick()', 'render()']):
    f.rect(50, 300 - i * 50, 160, 40, fill='panel', stroke='b', r=6); f.text(130, 325 - i * 50, t, size=13, anchor='middle')
f.rect(300, 60, 560, 110, fill='c', stroke='c', op=.08, r=12, sw=2); f.text(320, 86, 'Microtask queue  (promise callbacks, await, queueMicrotask)', size=13, weight=700)
for i, t in enumerate(['.then(cb)', 'after await', 'queueMicrotask']):
    f.rect(320 + i * 175, 104, 160, 44, fill='panel', stroke='c', r=6); f.text(400 + i * 175, 131, t, size=13, anchor='middle')
f.rect(300, 200, 560, 110, fill='d', stroke='d', op=.08, r=12, sw=2); f.text(320, 226, 'Task queue  (timers, clicks, network events, messages)', size=13, weight=700)
for i, t in enumerate(['setTimeout cb', 'click handler', 'fetch done']):
    f.rect(320 + i * 175, 244, 160, 44, fill='panel', stroke='d', r=6); f.text(400 + i * 175, 271, t, size=13, anchor='middle')
f.path('M300 127 C 260 127, 260 200, 232 210', stroke='c', sw=2.5, arrow=True)
f.path('M300 266 C 270 266, 260 300, 232 300', stroke='d', sw=2.5, arrow=True)
f.note(300, 340, 'When the stack is empty: run ALL microtasks, maybe draw the page, then take ONE task. Repeat.', size=13.5)
f.save('c1-eventloop')

# c2: debounce timeline
f = Fig(900, 260)
f.text(20, 28, 'Debounce waits for a pause; throttle lets one through per interval', size=16, weight=700, mono=False)
f.line(40, 90, 860, 90, stroke='line'); f.text(40, 70, 'key presses', size=12, fill='mute')
for x in [80, 120, 150, 190, 230, 420, 450, 480, 700]:
    f.circle(x, 90, 6, fill='b', stroke='b')
f.line(40, 160, 860, 160, stroke='line'); f.text(40, 140, 'debounce(300 ms): fires after the typing stops', size=12, fill='mute')
for x in [530, 750]:
    f.circle(x, 160, 9, fill='c', stroke='ink')
f.dim(230, 180, 530, 180, '300 ms quiet', size=11)
f.line(40, 230, 860, 230, stroke='line'); f.text(40, 212, 'throttle(200 ms): at most one per 200 ms', size=12, fill='mute')
for x in [80, 280, 420, 620, 700]:
    f.circle(x, 230, 9, fill='d', stroke='ink')
f.save('c2-debounce')

# c3: promise states
f = Fig(900, 300)
f.text(20, 28, 'A promise starts pending and settles once, for good', size=16, weight=700, mono=False)
f.box(60, 120, 180, 70, 'pending', col='r', size=16, sub='no value yet')
f.box(450, 60, 220, 70, 'fulfilled', col='c', size=16, sub='has a value')
f.box(450, 190, 220, 70, 'rejected', col='bad', size=16, sub='has a reason (an error)')
f.arrow(240, 140, 446, 100, stroke='c', sw=2.5); f.text(300, 108, 'resolve(value)', size=13, fill='c')
f.arrow(240, 170, 446, 222, stroke='bad', sw=2.5); f.text(300, 222, 'reject(error)', size=13, fill='bad')
f.text(700, 100, '→ .then(value => ...)', size=13); f.text(700, 230, '→ .catch(err => ...)', size=13)
f.note(60, 290, 'Once settled, a promise never changes. .finally() runs either way.', size=14)
f.save('c3-states')

# c4: sequential vs parallel awaits
f = Fig(900, 300)
f.text(20, 28, 'await one after another, or start together and await them all', size=16, weight=700, mono=False)
f.text(30, 70, 'sequential:  a = await getA(); b = await getB(); c = await getC();', size=13)
for i, (col, w) in enumerate([('b', 200), ('c', 160), ('d', 220)]):
    x = 30 + sum([200, 160, 220][:i])
    f.rect(x, 85, w, 34, fill=col, stroke=col, op=.25, r=6); f.text(x + w / 2, 107, 'ABC'[i], size=14, anchor='middle', weight=700)
f.text(640, 107, '= 580 ms', size=14, weight=700)
f.text(30, 170, 'parallel:  [a, b, c] = await Promise.all([getA(), getB(), getC()]);', size=13)
for i, (col, w) in enumerate([('b', 200), ('c', 160), ('d', 220)]):
    f.rect(30, 185 + i * 30, w, 24, fill=col, stroke=col, op=.25, r=6); f.text(30 + w / 2, 202 + i * 30, 'ABC'[i], size=13, anchor='middle', weight=700)
f.text(280, 228, '= 220 ms (the slowest)', size=14, weight=700)
f.note(30, 292, 'Wait in sequence only when each step needs the one before it.', size=14)
f.save('c4-parallel')

# c5: concurrency limit
f = Fig(900, 300)
f.text(20, 28, 'A pool of 3: never more than three downloads at once', size=16, weight=700, mono=False)
lanes = [[('1', 0, 180), ('4', 185, 120), ('7', 310, 200)], [('2', 0, 90), ('5', 95, 220), ('8', 320, 100)], [('3', 0, 260), ('6', 265, 140), ('9', 410, 120)]]
for li, lane in enumerate(lanes):
    y = 70 + li * 60
    f.text(30, y + 26, f'slot {li + 1}', size=13, fill='mute')
    for (t, x0, w) in lane:
        f.rect(100 + x0, y, w, 40, fill='c', stroke='c', op=.2, r=6); f.text(100 + x0 + w / 2, y + 26, 'file ' + t, size=13, anchor='middle')
f.note(30, 270, 'When any download finishes, the next one in the queue takes its slot.', size=14)
f.save('c5-pool')

# c6: HTTP request and response
f = Fig(900, 330)
f.text(20, 28, 'One HTTP round trip', size=16, weight=700, mono=False)
f.rect(30, 60, 380, 240, fill='b', stroke='b', op=.08, r=12, sw=2); f.text(50, 86, 'Request (from your page)', size=14, weight=700, mono=False)
f.lines(50, 116, ['POST /api/orders HTTP/1.1', 'Host: shop.example', 'Content-Type: application/json', 'Authorization: Bearer …', '', '{"item":"tea","qty":2}'], size=12.5, gap=22)
f.rect(490, 60, 380, 240, fill='c', stroke='c', op=.08, r=12, sw=2); f.text(510, 86, 'Response (from the server)', size=14, weight=700, mono=False)
f.lines(510, 116, ['HTTP/1.1 201 Created', 'Content-Type: application/json', 'Cache-Control: no-store', '', '{"id":"A-17","status":"new"}'], size=12.5, gap=22)
f.arrow(410, 130, 488, 130, stroke='ink', sw=2.5); f.arrow(488, 230, 410, 230, stroke='ink', sw=2.5)
f.note(30, 322, 'fetch() resolves when the headers arrive. Read the body with await res.json(). Check res.ok!', size=14)
f.save('c6-http')

# c7: stream chunks
f = Fig(900, 260)
f.text(20, 28, 'A stream delivers data in chunks as it arrives', size=16, weight=700, mono=False)
f.rect(30, 70, 140, 120, fill='r', stroke='r', op=.12, r=12, sw=2); f.text(100, 135, 'server', size=15, anchor='middle', weight=700, mono=False)
for i in range(5):
    f.rect(200 + i * 90, 110, 70, 40, fill='c', stroke='c', op=.12 + i * .08, r=6); f.text(235 + i * 90, 136, f'chunk {i+1}', size=11, anchor='middle')
f.arrow(650, 130, 700, 130, stroke='ink', sw=2)
f.rect(710, 70, 160, 120, fill='b', stroke='b', op=.12, r=12, sw=2); f.lines(730, 110, ['for await (const', '  chunk of stream)', '  handle(chunk)'], size=12, gap=20)
f.note(30, 230, 'You can show progress, or process a huge file, without waiting for all of it.', size=14)
f.save('c7-stream')

# c8: worker messages
f = Fig(900, 280)
f.text(20, 28, 'A worker runs on its own thread and talks only by messages', size=16, weight=700, mono=False)
f.rect(30, 60, 360, 170, fill='b', stroke='b', op=.08, r=12, sw=2); f.text(50, 88, 'Main thread (the page)', size=14, weight=700, mono=False)
f.lines(50, 118, ['clicks, drawing, the DOM', 'worker.postMessage(data)', 'worker.onmessage = …'], size=12.5, gap=24)
f.rect(510, 60, 360, 170, fill='e', stroke='e', op=.08, r=12, sw=2); f.text(530, 88, 'Worker thread', size=14, weight=700, mono=False)
f.lines(530, 118, ['no DOM, no window', 'heavy maths, parsing, images', 'self.postMessage(result)'], size=12.5, gap=24)
f.arrow(390, 125, 508, 125, stroke='ink', sw=2.5); f.text(410, 117, 'a copy of data', size=11, fill='mute')
f.arrow(508, 185, 390, 185, stroke='ink', sw=2.5); f.text(420, 205, 'result', size=11, fill='mute')
f.note(30, 268, 'The page stays smooth while the worker is busy.', size=14)
f.save('c8-worker')
