# Figures for the Brown line (n1-n10). Run: python3 tools/figs/n.py
from svg import Fig

# n1: what Node is
f = Fig(900, 280)
f.text(20, 28, 'Node.js: the same JavaScript engine, outside the browser', size=16, weight=700, mono=False)
f.rect(30, 55, 380, 175, fill='d', stroke='d', op=.06, r=12, sw=2); f.text(46, 80, 'In the browser', size=13, weight=700)
f.box(50, 95, 150, 46, 'V8 engine', col='b', size=12); f.box(220, 95, 170, 46, 'window, document', col='d', size=12)
f.box(50, 155, 150, 46, 'event loop', col='c', size=12); f.box(220, 155, 170, 46, 'fetch, localStorage', col='d', size=12)
f.rect(490, 55, 380, 175, fill='n', stroke='n', op=.08, r=12, sw=2); f.text(506, 80, 'In Node.js', size=13, weight=700)
f.box(510, 95, 150, 46, 'V8 engine', col='b', size=12); f.box(680, 95, 170, 46, 'fs, path, http', col='n', size=12)
f.box(510, 155, 150, 46, 'event loop (libuv)', col='c', size=12); f.box(680, 155, 170, 46, 'process, os, crypto', col='n', size=12)
f.arrow(410, 142, 488, 142, stroke='ink', sw=2)
f.note(30, 262, 'The language is identical. What changes is what the program can reach: files, the network, the system.', size=13)
f.save('n1-node')

# n2: paths
f = Fig(900, 270)
f.text(20, 28, 'Paths: where a file is, relative to the folder the program runs in', size=16, weight=700, mono=False)
tree = [('/app', 0, 'n'), ('main.js', 1, 'ink'), ('notes.txt', 1, 'ink'), ('data/', 1, 'n'), ('books.json', 2, 'ink'), ('downloads/', 1, 'n')]
for i, (t, d, col) in enumerate(tree):
    f.text(50 + d * 26, 72 + i * 26, ('└ ' if d else '') + t, size=13, fill=col, weight=700 if col == 'n' else 400)
rows = [('path.join("data", "books.json")', '"data/books.json"'), ('path.resolve("data/books.json")', '"/app/data/books.json"'), ('path.basename("data/books.json")', '"books.json"'), ('path.extname("books.json")', '".json"'), ('path.dirname("/app/data/books.json")', '"/app/data"')]
for i, (a, b) in enumerate(rows):
    y = 70 + i * 34
    f.text(290, y, a, size=12.5); f.text(640, y, '→ ' + b, size=12.5, fill='n', weight=700)
f.note(30, 255, 'Relative paths are resolved against process.cwd(), the folder you ran node in.', size=13)
f.save('n2-paths')

# n3: streams
f = Fig(900, 260)
f.text(20, 28, 'A stream moves data in small chunks, so a huge file never has to fit in memory', size=16, weight=700, mono=False)
f.box(30, 90, 170, 70, 'access.log', col='n', sub='2.3 MB on disk')
f.box(330, 90, 200, 70, 'Transform', col='e', sub='count, filter, change')
f.box(660, 90, 200, 70, 'Writable', col='c', sub='a file, the network')
for x in (215, 250, 285):
    f.rect(x, 113, 26, 24, fill='n', stroke='n', op=.3, r=3)
for x in (545, 580, 615):
    f.rect(x, 113, 26, 24, fill='e', stroke='e', op=.3, r=3)
f.arrow(200, 125, 328, 125, stroke='ink', sw=1.6); f.arrow(530, 125, 658, 125, stroke='ink', sw=1.6)
f.path('M760 162 C 760 215, 430 215, 430 165', stroke='bad', sw=1.6, dash='5 4', arrow=True)
f.text(595, 222, 'backpressure: "slow down, I\'m full"', size=12, anchor='middle', fill='bad')
f.note(30, 250, 'Only a few 64 KB chunks are in memory at any moment, however big the file is.', size=13)
f.save('n3-stream')

# n4: request and response
f = Fig(900, 280)
f.text(20, 28, 'An HTTP request and response', size=16, weight=700, mono=False)
f.rect(30, 55, 330, 170, fill='b', stroke='b', op=.07, r=12, sw=1.8); f.text(46, 80, 'request (from the client)', size=13, weight=700)
f.lines(46, 108, ['GET /books?sort=year HTTP/1.1', 'Host: localhost:3000', 'Accept: application/json', '', '(GET has no body)'], size=12, gap=20)
f.rect(540, 55, 330, 170, fill='n', stroke='n', op=.08, r=12, sw=1.8); f.text(556, 80, 'response (from your server)', size=13, weight=700)
f.lines(556, 108, ['HTTP/1.1 200 OK', 'Content-Type: application/json', 'Content-Length: 61', '', '[{"id":1,"title":"Eloquent JS"}]'], size=12, gap=20)
f.arrow(360, 110, 538, 110, stroke='ink', sw=2); f.arrow(538, 180, 360, 180, stroke='ink', sw=2)
f.box(395, 125, 110, 40, 'handler', col='c', size=12, sub='(req, res)')
f.note(30, 262, 'Method, path, headers and body in; status code, headers and body out.', size=13)
f.save('n4-http')

# n5: middleware
f = Fig(900, 250)
f.text(20, 28, 'Express middleware: each function handles the request or passes it on with next()', size=16, weight=700, mono=False)
steps = [('logger', 'mute'), ('express.json()', 'b'), ('auth', 'a'), ('route handler', 'n'), ('error handler', 'bad')]
for i, (t, col) in enumerate(steps):
    x = 30 + i * 172
    f.box(x, 80, 150, 60, t, col=col, size=12.5)
    if i < 4: f.arrow(x + 150, 110, x + 170, 110, stroke='ink', sw=1.6)
f.text(91, 165, 'next()', size=11.5, fill='mute', anchor='middle'); f.text(263, 165, 'next()', size=11.5, fill='mute', anchor='middle'); f.text(435, 165, 'next() or 401', size=11.5, fill='mute', anchor='middle')
f.text(607, 165, 'res.json(…)', size=11.5, fill='n', anchor='middle'); f.text(779, 165, 'next(err) lands here', size=11.5, fill='bad', anchor='middle')
f.note(30, 225, 'Order matters: middleware runs in the order you app.use() it.', size=13)
f.save('n5-middleware')

# n6: parameterised queries
f = Fig(900, 260)
f.text(20, 28, 'Never build SQL from strings: send the values separately', size=16, weight=700, mono=False)
f.rect(30, 60, 400, 140, fill='bad', stroke='bad', op=.06, r=12, sw=1.8); f.text(46, 84, 'string building (dangerous)', size=13, weight=700, fill='bad')
f.lines(46, 112, ['`SELECT * FROM users', '  WHERE name = \'${name}\'`', '', 'name = "x\' OR \'1\'=\'1"  → every row'], size=12, gap=20)
f.rect(470, 60, 400, 140, fill='ok', stroke='ok', op=.07, r=12, sw=1.8); f.text(486, 84, 'parameterised (safe)', size=13, weight=700, fill='ok')
f.lines(486, 112, ['db.prepare("SELECT * FROM users', '  WHERE name = ?").get(name)', '', 'the value is never read as SQL'], size=12, gap=20)
f.note(30, 240, 'SQL injection is one of the most common ways servers get broken into.', size=13)
f.save('n6-params')

# n7: password hashing and tokens
f = Fig(900, 280)
f.text(20, 28, 'Storing passwords and keeping people signed in', size=16, weight=700, mono=False)
f.box(30, 70, 150, 50, '"hunter2"', col='mute', size=12.5, sub='password')
f.box(230, 70, 170, 50, 'scrypt(pw, salt)', col='a', size=12.5, sub='slow on purpose')
f.box(450, 70, 410, 50, 'salt:9c1f…  hash:4e7a0b…', col='n', size=12.5, sub='stored in the database')
f.arrow(180, 95, 228, 95, stroke='ink', sw=1.6); f.arrow(400, 95, 448, 95, stroke='ink', sw=1.6)
f.box(30, 170, 190, 54, 'session id cookie', col='b', size=12.5, sub='server looks it up')
f.box(260, 170, 270, 54, 'header.payload.signature', col='e', size=12.5, sub='JWT: server checks the signature')
f.box(570, 170, 290, 54, 'HttpOnly, Secure, SameSite', col='c', size=12.5, sub='cookie settings that block theft')
f.note(30, 262, 'Never store passwords themselves, only slow salted hashes, and compare them in constant time.', size=13)
f.save('n7-auth')

# n8: polling vs SSE vs websockets
f = Fig(900, 280)
f.text(20, 28, 'Three ways to get updates from a server', size=16, weight=700, mono=False)
labels = [('polling', 'mute', 70), ('server-sent events', 'b', 145), ('WebSocket', 'n', 220)]
for t, col, y in labels:
    f.text(30, y + 5, t, size=12.5, weight=700, fill=col)
    f.line(200, y, 860, y, stroke='line', sw=1)
for x in (230, 360, 490, 620, 750):
    f.arrow(x, 62, x + 30, 62, stroke='mute', sw=1.3); f.arrow(x + 30, 78, x, 78, stroke='mute', sw=1.3)
f.arrow(230, 137, 260, 137, stroke='b', sw=1.5)
for x in (300, 450, 520, 700, 790):
    f.arrow(x + 25, 153, x, 153, stroke='b', sw=1.5)
for x, d in ((260, 1), (330, -1), (420, -1), (480, 1), (600, -1), (650, 1), (760, -1)):
    if d > 0: f.arrow(x, 214, x + 30, 214, stroke='n', sw=1.5)
    else: f.arrow(x + 30, 226, x, 226, stroke='n', sw=1.5)
f.note(30, 268, 'Polling asks again and again; SSE streams one way; a WebSocket talks both ways at any time.', size=13)
f.save('n8-realtime')

# n9: CLI
f = Fig(900, 250)
f.text(20, 28, 'A command-line program: arguments in, text and an exit code out', size=16, weight=700, mono=False)
f.rect(30, 60, 840, 130, fill='ink', stroke='ink', op=.9, r=10)
f.lines(50, 92, ['$ todo add "Buy tea" --due friday', 'Added #4: Buy tea (due friday)', '$ todo list --done', '  ✓ #1 Write the CLI lesson', '$ echo $?   # 0 means success'], size=13, gap=20, fill='bg')
f.note(30, 225, 'process.argv holds the words; util.parseArgs turns them into options; exit codes report success.', size=13)
f.save('n9-cli')

# n10: deploy
f = Fig(900, 260)
f.text(20, 28, 'From your laptop to the internet', size=16, weight=700, mono=False)
steps = [('git push', 'mute', 'your code'), ('build', 'e', 'npm ci, tests'), ('host', 'n', 'Render, Fly.io, a VPS'), ('process', 'c', 'node, restarts, logs'), ('HTTPS + domain', 'b', 'books.example.com')]
for i, (t, col, sub) in enumerate(steps):
    x = 30 + i * 172
    f.box(x, 80, 150, 64, t, col=col, size=13, sub=sub)
    if i < 4: f.arrow(x + 150, 112, x + 170, 112, stroke='ink', sw=1.6)
f.lines(30, 190, ['config comes from environment variables, never from the code: PORT, DATABASE_URL, SESSION_SECRET'], size=12.5)
f.note(30, 235, 'A health check (GET /health → 200) lets the host know your app is alive.', size=13)
f.save('n10-deploy')
