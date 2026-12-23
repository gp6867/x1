export interface NodejsError {
  slug: string;
  title: string;
  exactMessage: string;
  metaTitle: string;
  metaDescription: string;
  shortAnswer: string;
  cause: string;
  badCode: string;
  goodCode: string;
  steps: string[];
  faqs: { q: string; a: string }[];
  related: string[];
  deepDive?: { heading: string; blocks: string[] }[];
  searchKeywords?: string[];
}

export const nodejsErrors: NodejsError[] = [
  {
    slug: 'eaddrinuse-address-already-in-use',
    title: "Fix Node.js: EADDRINUSE address already in use",
    exactMessage: "Error: listen EADDRINUSE: address already in use :::3000",
    metaTitle: "Fix Node.js EADDRINUSE: address already in use",
    metaDescription: "Fix Node.js EADDRINUSE address already in use. Find and kill the process holding the port, or use PORT env var. Real commands for macOS, Linux and Windows.",
    shortAnswer: "Node.js EADDRINUSE means another process is already listening on the port you tried to bind (usually 3000). Find and kill that process with lsof -i :3000 and kill -9 <PID>, use a different port, or read PORT from process.env. The error is OS-level - not a Node bug.",
    cause: "When you call app.listen(3000), Node asks the OS to bind port 3000. If another process already holds that port - an old Node server, a Docker container, another app - the OS rejects the bind and Node throws EADDRINUSE. The port number in the message (::3000) is your clue. Common sources: a previous Node process still running after a nodemon crash, a Docker container publishing the same port, two apps defaulting to 3000 (Next.js, Create React App, Express all use 3000), or a hardcoded port on a platform that assigns PORT via env var.",
    badCode: `// Wrong 1: port 3000 already in use by another process
const express = require('express');
const app = express();
app.listen(3000);
// Error: listen EADDRINUSE: address already in use :::3000

// Wrong 2: hardcoded port on a hosting platform
app.listen(3000);
// Heroku / Railway / Render assign process.env.PORT - 3000 may be taken

// Wrong 3: two servers in the same process
const server1 = app.listen(3000);
// ... later in the same file
const server2 = app.listen(3000);  // EADDRINUSE

// Wrong 4: nodemon crashed, old process still holding the port
// nodemon app.js -> crash on startup
// next \`npm run dev\` -> EADDRINUSE because old process is alive`,
    goodCode: `// Fix 1: find and kill the blocking process
// macOS / Linux:
//   lsof -i :3000
//   kill -9 <PID>
// Windows:
//   netstat -ano | findstr :3000
//   taskkill /PID <PID> /F

// Fix 2: use a different port
app.listen(3001);

// Fix 3: use PORT env var (required for deployment)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Listening on', PORT));

// Fix 4: let the OS choose a free port
const server = app.listen(0);
const port = server.address().port;
console.log('Listening on', port);

// Fix 5: graceful shutdown releases the port
process.on('SIGTERM', () => server.close(() => process.exit(0)));
process.on('SIGINT', () => server.close(() => process.exit(0)));`,
    steps: [
      "Read the error - it names the port (e.g. :::3000)",
      "Find the process holding the port: lsof -i :3000 (macOS/Linux) or netstat -ano | findstr :3000 (Windows)",
      "Kill the process: kill -9 <PID> (macOS/Linux) or taskkill /PID <PID> /F (Windows)",
      "Restart your app - the port is now free",
      "Or use a different port: app.listen(3001)",
      "For production, always use process.env.PORT (Heroku, Railway, Vercel, Docker all set it)"
    ],
    faqs: [
      {q: "Why do I get EADDRINUSE after nodemon restarts?", a: "nodemon can leave the old process running if it crashes on startup. Run lsof -i :3000 to find it and kill it. Or restart the terminal - the process dies with the shell."},
      {q: "How do I find what is using port 3000 on Windows?", a: "Run netstat -ano | findstr :3000. The last column is the PID. Then taskkill /PID <PID> /F kills it. Administrator PowerShell may be required."},
      {q: "Is EADDRINUSE a Node.js bug?", a: "No - it is an OS-level error. The port is genuinely in use by another process. Fix it by killing the process, changing the port, or reading process.env.PORT."},
      {q: "What is process.env.PORT?", a: "An environment variable that hosting platforms set. Heroku, Railway, Render, Vercel all assign a port. Use it: app.listen(process.env.PORT || 3000) - the fallback 3000 is for local dev."},
      {q: "How do I free the port when my Node process exits?", a: "Handle SIGTERM and SIGINT and call server.close(). This releases the port cleanly. In dev, if nodemon leaves the process, kill it manually with kill -9."}
    ],
    related: ['javascript-heap-out-of-memory', 'econnrefused-connect-error'],
    deepDive: [
      {
        heading: 'Reading the EADDRINUSE message',
        blocks: [
          `The message "listen EADDRINUSE: address already in use :::3000" has three parts: EADDRINUSE (the code), "address already in use" (the OS reason), and :::3000 (the port - ::: means IPv6 any-address, the same port applies to IPv4).`,
          `The port number is your clue. If the process is yours (old nodemon), kill it. If it is a system service (Docker, systemd), change your port. The same error on a different port means a different process - read the number carefully.`
        ]
      },
      {
        heading: 'Finding the process: lsof, netstat, ss',
        blocks: [
          `macOS / Linux: \`lsof -i :3000\` prints the process holding port 3000. On newer systems \`ss -tlnp | grep 3000\` is faster. Windows: \`netstat -ano | findstr :3000\` prints the PID.`,
          `Once you have the PID, kill it: \`kill -9 <PID>\` (macOS/Linux) or \`taskkill /PID <PID> /F\` (Windows). The -9 / /F is a forceful kill - the process cannot refuse. After killing, restart your app.`
        ]
      },
      {
        heading: 'process.env.PORT in production',
        blocks: [
          `Platforms like Heroku, Railway, Render, Vercel, and Docker assign a random port via \`process.env.PORT\`. If you hardcode 3000, the platform may assign a different port and your app is unreachable - or 3000 may already be taken.`,
          `The standard pattern: \`const PORT = process.env.PORT || 3000;\`. In production, PORT is set - your app listens on it. Locally, PORT is unset - the fallback 3000 applies.`
        ]
      },
      {
        heading: 'Docker port conflict: -p 3000:3000 twice',
        blocks: [
          `If you run two containers both mapped to \`:3000\`, the second fails with EADDRINUSE. Check running containers with \`docker ps\` and look for the port column.`,
          `Fix: stop the first container (\`docker stop <name>\`), or map the second to a different host port (\`-p 3001:3000\`). Inside the container, the app still listens on 3000.`
        ]
      }
    ],
    searchKeywords: ["eaddrinuse", "address already in use node", "nodejs eaddrinuse", "port 3000 already in use", "node eaddrinuse fix"]
  },
  {
    slug: 'unhandled-promise-rejection',
    title: "Fix Node.js: UnhandledPromiseRejectionWarning",
    exactMessage: "UnhandledPromiseRejectionWarning: Error: something went wrong\n(node:12345) UnhandledPromiseRejectionWarning: Unhandled promise rejection. This error originated either by throwing inside of an async function without a catch block, or by rejecting a promise which was not handled with .catch().",
    metaTitle: "Fix Node.js UnhandledPromiseRejection Warning",
    metaDescription: "Fix Node.js UnhandledPromiseRejectionWarning. Add .catch() handlers, use async/await with try/catch, and fix async map loops with real code.",
    shortAnswer: "Node.js UnhandledPromiseRejectionWarning means a Promise rejected and nobody called .catch() or awaited it inside try/catch. Node 15+ crashes the process on unhandled rejections by default; older versions only warn. Fix by adding .catch() to every promise, wrapping await in try/catch, and handling async errors in map/filter loops with Promise.allSettled.",
    cause: "A Promise rejects when its async work fails - a fetch returns 500, JSON.parse gets bad data, a database query throws. If the caller does not attach .catch() (or await inside try/catch), the rejection is unhandled. Node tracks this and warns (Node 14) or crashes the process (Node 15+ by default). Common patterns: fire-and-forget fetch, async operations inside .map that are not awaited, try/catch missing around await, or a rejected promise returned from an async function without a catch at the call site.",
    badCode: `// Wrong 1: fetch without .catch
fetch('https://api.example.com/data').then(r => r.json());
// network error -> UnhandledPromiseRejectionWarning

// Wrong 2: async function called without try/catch
async function getUser() {
  const res = await fetch('/api/user');
  return res.json();
}
getUser();  // if fetch fails, unhandled rejection

// Wrong 3: async inside .map that throws
const users = items.map(async (item) => {
  const data = await fetch('/api/' + item);
  return data.json();
});
// one rejection -> unhandled (the promise in the array has no .catch)

// Wrong 4: re-thrown inside .then without a second .catch
Promise.resolve()
  .then(() => { throw new Error('boom'); })
  .then(() => console.log('never'));  // no .catch after the throw

// Wrong 5: setTimeout inside async without catch
setTimeout(async () => {
  await fetch('/api/foo');  // rejection is unhandled
}, 1000);`,
    goodCode: `// Fix 1: .catch() on every promise chain
fetch('https://api.example.com/data')
  .then(r => r.json())
  .catch(err => console.error('Fetch failed:', err));

// Fix 2: try/catch around await
async function getUser() {
  try {
    const res = await fetch('/api/user');
    return await res.json();
  } catch (err) {
    console.error('getUser failed:', err);
    return null;
  }
}

// Fix 3: Promise.allSettled for concurrent work
const results = await Promise.allSettled(
  items.map(item => fetch('/api/' + item).then(r => r.json()))
);
// results is array of {status, value|reason} - no unhandled rejection

// Fix 4: rethrow with catch chain
Promise.resolve()
  .then(() => { throw new Error('boom'); })
  .catch(err => console.error('caught:', err));

// Fix 5: process-level safety net
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  // in production: log and exit gracefully
});

// Fix 6: make async event handlers safe
process.on('SIGTERM', async () => {
  await cleanup().catch(err => console.error(err));
  process.exit(0);
});`,
    steps: [
      "Read the warning - it names the promise chain that rejected (usually the file and line)",
      "Add .catch() to the promise, or wrap the await in try/catch",
      "For async operations inside .map/filter/forEach, use Promise.all() or Promise.allSettled()",
      "For fire-and-forget async calls (event handlers, timers), attach .catch() explicitly",
      "Add process.on('unhandledRejection') as a safety net - log and exit gracefully",
      "Check Node version behavior - Node 15+ crashes by default; do not silence the crash"
    ],
    faqs: [
      {q: "Why does Node 15+ crash on unhandled rejections?", a: "Node 15 changed the default from warn to crash. Silent unhandled rejections hide bugs - the crash is intentional. Fix the code instead of adding a handler that swallows errors."},
      {q: "What is the difference between try/catch and .catch()?", a: "try/catch works with async/await; .catch() works with promise chains. Both catch rejections. Use try/catch in async functions, .catch() on promise chains returned from other code."},
      {q: "Why does async in .map not catch?", a: ".map returns an array of promises. If one rejects and nobody attaches .catch to that element, it is unhandled. Use Promise.all() (fails fast) or Promise.allSettled() (collects results) - both handle rejections."},
      {q: "How do I handle errors in event handlers?", a: "Wrap async event handlers in try/catch, or call .catch() on the returned promise. Event emitters do not catch async errors - you must."},
      {q: "What is process.on('unhandledRejection')?", a: "A Node.js event fired when a promise rejects without .catch. Use it to log the error and exit gracefully. It is a safety net, not a fix - the real fix is adding the missing .catch."}
    ],
    related: ['err-http-headers-sent', 'econnrefused-connect-error'],
    deepDive: [
      {
        heading: 'Node 14 vs Node 15: warn vs crash',
        blocks: [
          `In Node 14, an unhandled rejection prints a warning and continues. The process stays alive - the rejection is silently lost. In Node 15+, the default is to crash the process with a non-zero exit code.`,
          `This is intentional. Silent unhandled rejections are bugs. If you must keep the process alive during a migration, use \`--unhandled-rejections=warn\`. Fix the code instead - the crash surfaces the real problem.`
        ]
      },
      {
        heading: 'The .map(async) trap',
        blocks: [
          `\`items.map(async (item) => { await fetch(...) })\` returns an array of promises. Each one can reject independently. If the array itself is not awaited with Promise.all, the rejections are unhandled.`,
          `Fix: \`await Promise.all(items.map(async item => fetch(...)))\` - fails on the first rejection. Or \`Promise.allSettled\` - collects all results, each as {status, value|reason}. Both handle every rejection.`
        ]
      },
      {
        heading: 'Fire-and-forget async: setTimeout and event emitters',
        blocks: [
          `\`setTimeout(async () => { await fetch('/api'); }, 1000)\` creates a promise nobody is watching. If the fetch fails, the rejection is unhandled - the setTimeout callback does not return the promise.`,
          `Fix: wrap in try/catch inside the callback: \`setTimeout(async () => { try { await fetch('/api'); } catch (e) { console.error(e); } }, 1000)\`. Same for event listeners on socket, HTTP server, or stream.`
        ]
      },
      {
        heading: 'process.on("unhandledRejection"): the safety net',
        blocks: [
          `Use it to log the error with context and exit gracefully: \`process.on('unhandledRejection', (reason, promise) => { console.error('Unhandled:', reason); process.exit(1); })\`.` ,
          `Do not use it to suppress errors silently. In production, log to your error tracker (Sentry, Datadog) before exiting. The exit code tells the process manager (PM2, systemd) to restart.`
        ]
      }
    ],
    searchKeywords: ["unhandled promise rejection", "unhandledpromiserejectionwarning", "node unhandled promise", "nodejs promise rejection", "unhandled rejection node"]
  },
  {
    slug: 'err-http-headers-sent',
    title: "Fix Node.js: ERR_HTTP_HEADERS_SENT",
    exactMessage: "Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client",
    metaTitle: "Fix Node.js ERR_HTTP_HEADERS_SENT Error",
    metaDescription: "Fix Node.js ERR_HTTP_HEADERS_SENT. Stop sending res.send/res.json twice, add return statements after send, and fix Express middleware order with real code.",
    shortAnswer: "Node.js ERR_HTTP_HEADERS_SENT means your code called res.send(), res.json(), res.end(), or res.redirect() more than once on the same request. The first call sends headers; the second tries to send them again, which HTTP does not allow. Fix by adding return statements after res.send, checking Express middleware order (do not call next() after send), or checking res.headersSent in error handlers.",
    cause: "In Node.js HTTP, once headers are sent, they cannot be changed. res.send() and res.json() both send headers and the body. If code calls them again - directly or via a middleware chain - Node throws ERR_HTTP_HEADERS_SENT. Common causes: missing return after res.send in an if branch (code continues to a second send), a middleware that calls next() after res.send (the next handler sends again), Express error middleware running after the response was already sent, or async operations (setTimeout, callbacks) that call res.send after the original response was sent.",
    badCode: `// Wrong 1: missing return after res.send
app.get('/user/:id', (req, res) => {
  if (!req.params.id) {
    res.status(400).send('Missing id');
    // forgot: return;
  }
  res.json({ ok: true });
  // ERR_HTTP_HEADERS_SENT - headers already sent by the first send
});

// Wrong 2: middleware calls next() after res.send
app.use((req, res, next) => {
  if (!req.user) {
    res.status(401).send('Unauthorized');
    next();  // wrong - response already sent
  }
  next();
});

// Wrong 3: error middleware after response sent
app.get('/api/data', async (req, res) => {
  res.json({ ok: true });
  throw new Error('after response');  // hits error handler
});
app.use((err, req, res, next) => {
  res.status(500).send(err.message);  // ERR_HTTP_HEADERS_SENT
});

// Wrong 4: setTimeout calls res.send after response
app.get('/slow', (req, res) => {
  res.send('ok');
  setTimeout(() => res.send('late'), 1000);
  // ERR_HTTP_HEADERS_SENT after 1 second
});

// Wrong 5: res.json twice in if/else without return
if (ok) res.json({ ok: true });
else res.json({ ok: false });
res.json({ done: true });  // third send - always ERR_HTTP_HEADERS_SENT`,
    goodCode: `// Fix 1: add return after res.send/res.json
app.get('/user/:id', (req, res) => {
  if (!req.params.id) {
    return res.status(400).send('Missing id');
  }
  return res.json({ ok: true });
});

// Fix 2: do not call next() after res.send
app.use((req, res, next) => {
  if (!req.user) {
    return res.status(401).send('Unauthorized');
  }
  next();
});

// Fix 3: check res.headersSent in error middleware
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);  // let Express handle the already-sent case
  }
  res.status(500).send(err.message);
});

// Fix 4: guard setTimeout callbacks
app.get('/slow', (req, res) => {
  setTimeout(() => {
    if (!res.headersSent) res.send('late');
  }, 1000);
});

// Fix 5: use if/else with return, single response
if (ok) return res.json({ ok: true });
return res.json({ ok: false });

// Fix 6: single endpoint - use a response helper
const send = (res, code, data) => {
  if (res.headersSent) return;
  res.status(code).json(data);
};`,
    steps: [
      "Read the error stack - it points at the line that called res.send/res.json the second time",
      "Search for all res.send, res.json, res.end, res.redirect, res.render in that route",
      "Add return before each res.send: return res.status(400).send(...)",
      "In middleware, do not call next() after res.send - return early",
      "In error handlers, check res.headersSent before writing: if (res.headersSent) return next(err)",
      "Avoid res.send inside setTimeout/setInterval callbacks after the response is done"
    ],
    faqs: [
      {q: "What does ERR_HTTP_HEADERS_SENT mean?", a: "HTTP response headers can be sent only once. res.send() and res.json() send headers. Calling them twice throws this error. The fix is always to return after sending, or check res.headersSent."},
      {q: "Why does Express error middleware trigger this?", a: "If a route calls res.json() then throws, the error middleware tries to send again. Add if (res.headersSent) return next(err) at the top of the error middleware."},
      {q: "Is res.end the same as res.send?", a: "res.end sends only the body (no status/headers changes). res.send sends body plus Content-Length. Both are final - calling either twice throws ERR_HTTP_HEADERS_SENT."},
      {q: "Can I just call next() after res.send?", a: "No - next() runs the next middleware, which will try to send a response. Return from the handler instead of calling next()."},
      {q: "How do I guard against this in error handlers?", a: "Check res.headersSent: if (res.headersSent) return next(err); before writing. Express passes the error to the default handler for the already-sent case."}
    ],
    related: ['unhandled-promise-rejection', 'eaddrinuse-address-already-in-use'],
    deepDive: [
      {
        heading: 'Reading the ERR_HTTP_HEADERS_SENT stack trace',
        blocks: [
          `The stack trace names the exact line that called res.send or res.json the second time. It is often a line inside Express middleware, not the route itself.`,
          `Search for all occurrences of res.send, res.json, res.end, res.redirect in that file. Count them - if more than one can run for the same request, you have the bug.`
        ]
      },
      {
        heading: 'Express middleware: order matters',
        blocks: [
          `Express runs middleware in order. If a middleware calls res.send and then next(), the next handler runs with a response that already ended - it tries to send again.`,
          `Fix: do not call next() after res.send. Either return, or structure the middleware so next() only runs when the response is not sent.`
        ]
      },
      {
        heading: 'res.headersSent: the guard for error handlers',
        blocks: [
          `In error middleware, check \`res.headersSent\` before writing: \`if (res.headersSent) return next(err);\`. This is the official Express pattern for the "response already sent, error happened later" case.`,
          `The res.headersSent property is true after res.send/res.json/res.end/res.write has been called. It is false before. Check it whenever writing might race with a previous response.`
        ]
      },
      {
        heading: 'Async responses: setTimeout and streaming',
        blocks: [
          `If you call res.send and then later a timer or callback calls res.send again, you get ERR_HTTP_HEADERS_SENT. The response is already closed - the second send fails.`,
          `For streaming, use res.write (sends chunks) and res.end (closes). Never call res.send after res.write - res.send sends headers which are already sent by the first res.write.`
        ]
      }
    ],
    searchKeywords: ["err_http_headers_sent", "cannot set headers after they are sent", "node headers already sent", "express headers sent", "err http headers sent fix"]
  },
  {
    slug: 'javascript-heap-out-of-memory',
    title: "Fix Node.js: JavaScript heap out of memory",
    exactMessage: "FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory",
    metaTitle: "Fix Node.js JavaScript Heap Out of Memory",
    metaDescription: "Fix Node.js JavaScript heap out of memory. Raise --max-old-space-size, find memory leaks with DevTools and fix large buffers with real commands.",
    shortAnswer: "Node.js JavaScript heap out of memory means the V8 heap hit its limit (default 2GB on 64-bit, 512MB on 32-bit). Fix by raising the limit with --max-old-space-size=4096, finding the memory leak (a growing array, event listener, or global cache) with Chrome DevTools, or optimizing large data operations (streaming instead of loading into RAM).",
    cause: "V8 (the JS engine in Node) allocates memory in two regions: the young generation (small, fast GC) and the old generation (larger, slower GC). The limit for the old generation is set by --max-old-space-size (default 2GB on 64-bit platforms, 512MB on 32-bit). If the app allocates more than that, V8 aborts with JavaScript heap out of memory. Common causes: a memory leak (growing array, unbounded cache, event listeners never removed), loading a huge file into memory (readFileSync on a 5GB log), an infinite loop creating objects, or many concurrent requests holding large buffers.",
    badCode: `// Wrong 1: reading huge file into memory
const fs = require('fs');
const data = fs.readFileSync('big-5gb.log', 'utf-8');
// 5GB string -> heap out of memory

// Wrong 2: unbounded cache
const cache = new Map();
setInterval(() => {
  for (let i = 0; i < 1000; i++) cache.set(Math.random(), { data: 'x'.repeat(10000) });
}, 1000);
// cache grows forever -> heap out of memory

// Wrong 3: many concurrent requests, no backpressure
app.get('/api/data', async (req, res) => {
  const data = await db.query('SELECT * FROM huge_table');  // 2GB result
  res.json(data);
});
// 10 concurrent requests -> 20GB in memory

// Wrong 4: event listeners never removed
app.on('request', (req) => {
  app.on('data', () => {});  // adds a listener per request
});
// listener list grows forever

// Wrong 5: infinite object creation
function loop() {
  const arr = [];
  while (true) arr.push(new Array(10000).fill(0));
}
loop();
// quick heap OOM`,
    goodCode: `// Fix 1: stream large files instead of readFileSync
const fs = require('fs');
fs.createReadStream('big-5gb.log')
  .pipe(process.stdout);
// constant memory, no heap growth

// Fix 2: bounded cache with size limit
const LRU = require('lru-cache');
const cache = new LRU({ max: 500, maxSize: 100 * 1024 * 1024 });
// 500 items max, 100MB total - evicts oldest

// Fix 3: stream DB results
const stream = db.query('SELECT * FROM huge_table').stream();
stream.on('data', row => res.write(JSON.stringify(row) + '\\n'));
stream.on('end', () => res.end());
// constant memory with streaming

// Fix 4: remove event listeners
const handler = (data) => {};
app.on('data', handler);
// later:
app.off('data', handler);

// Fix 5: raise the heap limit for a legit use case
// package.json: "start": "node --max-old-space-size=4096 index.js"
// or: NODE_OPTIONS=--max-old-space-size=4096 node index.js
// 4096 MB = 4 GB heap limit

// Fix 6: debug with Chrome DevTools
// node --inspect index.js
// Open chrome://inspect -> click "inspect" -> Memory tab
// Take heap snapshots, find the growing objects`,
    steps: [
      "Read the error - it says Reached heap limit or JavaScript heap out of memory",
      "Check the current limit: node -e \"console.log(require('v8').getHeapStatistics().heap_size_limit / 1024 / 1024 + ' MB')\"",
      "Raise the limit temporarily: node --max-old-space-size=4096 index.js (4 GB)",
      "If the limit was already raised, there is a memory leak - run node --inspect and use Chrome DevTools",
      "Take two heap snapshots 30s apart, find the growing object type",
      "Common leaks: unbounded cache, event listeners, closures holding large data, infinite loops"
    ],
    faqs: [
      {q: "What is the default heap size in Node?", a: "About 2 GB on 64-bit platforms, 512 MB on 32-bit. Check with node -e \"console.log(require('v8').getHeapStatistics().heap_size_limit / 1024 / 1024)\" - it prints the MB."},
      {q: "How do I increase the heap limit?", a: "node --max-old-space-size=4096 index.js, or set NODE_OPTIONS=--max-old-space-size=4096. 4096 = 4 GB. This is a temporary fix - the real fix is finding the leak."},
      {q: "How do I find a memory leak?", a: "Run node --inspect. Open chrome://inspect, click inspect. Go to Memory tab, take a heap snapshot, wait 60s, take another. Compare - the growing object type is the leak."},
      {q: "Can I use more than 2 GB on my machine?", a: "Yes - --max-old-space-size=8192 gives 8 GB. But more heap means more GC pause time. Fix the leak instead of raising the limit endlessly."},
      {q: "Why does heap OOM happen with streams?", a: "Streams use constant memory. If your stream buffers internally (highWaterMark) or transforms to an array, it still grows. Ensure pipeline() backpressure - do not collect all data in an array."}
    ],
    related: ['eaddrinuse-address-already-in-use', 'unhandled-promise-rejection'],
    deepDive: [
      {
        heading: 'Reading the heap OOM error',
        blocks: [
          `The FATAL ERROR line says "Reached heap limit" or "JavaScript heap out of memory". The two lines together: Reached heap limit Allocation failed - the allocation failed because the limit was reached.`,
          `The process exits with code 134 (SIGABRT) or 137 (SIGKILL from the OOM killer). The exit code tells you which: 134 is V8 heap, 137 is OS-level OOM (the whole machine ran out of RAM).`
        ]
      },
      {
        heading: 'Raising the limit: --max-old-space-size',
        blocks: [
          `Set via CLI: \`node --max-old-space-size=4096 index.js\` (4 GB). Or via env: \`NODE_OPTIONS=--max-old-space-size=4096 node index.js\`. In package.json: \`"start": "node --max-old-space-size=4096 index.js"\`.`,
          `Verify: \`node --max-old-space-size=4096 -e "console.log(require('v8').getHeapStatistics().heap_size_limit / 1024 / 1024 + ' MB')"\` - prints 4096. This helps if the app genuinely needs more heap - but if it grows unbounded, you have a leak.`
        ]
      },
      {
        heading: 'Finding leaks with Chrome DevTools',
        blocks: [
          `Run \`node --inspect index.js\`. Open Chrome -> \`chrome://inspect\` -> click "inspect" on your process. Go to the Memory tab.`,
          `Take a heap snapshot, wait 60 seconds with normal traffic, take another snapshot. Compare - the growing object type (e.g. Array, Object, Buffer) is the leak. Expand the retainer path to see what is holding it.`
        ]
      },
      {
        heading: 'Streaming: constant memory for large data',
        blocks: [
          `\`fs.readFileSync('5gb.log')\` loads the entire 5GB into memory. \`fs.createReadStream('5gb.log')\` streams it in 64KB chunks - constant memory.`,
          `Use \`stream.pipeline()\` or \`for await (const chunk of stream)\` to process data. Set \`highWaterMark\` if you need bigger chunks. Never call \`.toArray()\` or collect all chunks into an array if the data is large.`
        ]
      }
    ],
    searchKeywords: ["javascript heap out of memory", "nodejs heap out of memory", "node memory limit", "node max-old-space-size", "v8 heap limit"]
  },
  {
    slug: 'econnrefused-connect-error',
    title: "Fix Node.js: ECONNREFUSED connect error",
    exactMessage: "Error: connect ECONNREFUSED 127.0.0.1:5432",
    metaTitle: "Fix Node.js ECONNREFUSED Connect Error",
    metaDescription: "Fix Node.js ECONNREFUSED connect error. Check if the service is running, verify the port and host, and fix Docker networking with real commands.",
    shortAnswer: "Node.js ECONNREFUSED means Node tried to connect to a port on a host and nothing was listening there. The connection was actively refused - the host is reachable but the service is down or on a different port. Fix by starting the service (Postgres, Redis, API), checking the port and host in the connection string, or fixing Docker networking (use the service name, not localhost).",
    cause: "When Node calls net.connect() (via http.request, fetch, axios, or a database client), the OS sends a TCP SYN to the host:port. If the host is up but no process is listening on that port, the OS replies with RST - Node throws ECONNREFUSED. This is different from ECONNRESET (connection reset) or ETIMEDOUT (host unreachable). Common causes: the target service (Postgres, MySQL, Redis, an HTTP API) is not running, the port is wrong (5432 vs 5433), the host is wrong (localhost inside Docker is the container, not the host), or the service is bound to 127.0.0.1 only - another container cannot reach it.",
    badCode: `// Wrong 1: Postgres not running
const { Client } = require('pg');
const client = new Client({ host: 'localhost', port: 5432, ... });
await client.connect();
// Error: connect ECONNREFUSED 127.0.0.1:5432

// Wrong 2: wrong port
// Postgres is on 5433 (not default 5432)
new Client({ host: 'localhost', port: 5432 });

// Wrong 3: connecting from inside Docker to localhost
// App in container A, Postgres in container B
new Client({ host: 'localhost', port: 5432 });
// localhost = container A, not the host or container B

// Wrong 4: API server not started
fetch('http://localhost:5000/api/users');
// Error: connect ECONNREFUSED 127.0.0.1:5000

// Wrong 5: service bound to 127.0.0.1 only
// Server listen: app.listen(5000, '127.0.0.1')
// Another container tries to reach it via host IP - refused`,
    goodCode: `// Fix 1: start the service
// Check if Postgres is running:
//   pg_isready -h localhost -p 5432
//   systemctl status postgresql
//   docker ps | grep postgres
// Start it:
//   systemctl start postgresql
//   docker compose up -d postgres

// Fix 2: verify the port
// Check what port the service is on:
//   ss -tlnp | grep 5432
//   netstat -an | grep 5432
// Update the connection string: port: 5433

// Fix 3: Docker networking - use service name
// docker-compose.yml
// services:
//   app:
//     environment:
//       DATABASE_URL: postgres://user:pass@postgres:5432/db
//   postgres:
//     image: postgres:16
// host 'postgres' resolves to the postgres container - not localhost

// Fix 4: bind to 0.0.0.0 (all interfaces) for cross-container access
app.listen(5000, '0.0.0.0');
// not '127.0.0.1' - that is loopback only

// Fix 5: retry with backoff (for startup ordering)
async function waitForService(url, retries = 30) {
  for (let i = 0; i < retries; i++) {
    try {
      await fetch(url);
      return;
    } catch (err) {
      if (err.code !== 'ECONNREFUSED') throw err;
      await new Promise(r => setTimeout(r, 1000));
    }
  }
  throw new Error('Service never came up');
}

// Fix 6: check from the same container
// docker exec app-container curl http://postgres:5432
// or: nc -zv postgres 5432`,
    steps: [
      "Read the error - it names the host:port (e.g. 127.0.0.1:5432) that refused the connection",
      "Check if the target service is running: systemctl status postgresql, docker ps, ps aux | grep redis",
      "Verify the port: ss -tlnp | grep <port> (Linux) or netstat -an | findstr <port> (Windows)",
      "Fix the connection string - correct host, port, protocol",
      "In Docker, use the service name (postgres, redis) not localhost - localhost is the current container",
      "Add retry logic for startup ordering (app starts before the DB)"
    ],
    faqs: [
      {q: "What does ECONNREFUSED mean?", a: "The TCP connection was refused - the host is reachable but no process is listening on that port. Compare with ETIMEDOUT (host unreachable, no reply) and ECONNRESET (connection dropped mid-stream)."},
      {q: "Why does localhost work on my machine but not in Docker?", a: "Inside a container, localhost is the container itself. Postgres in another container is not at localhost - it is at the service name (postgres, db) defined in docker-compose.yml."},
      {q: "How do I check if Postgres is running?", a: "pg_isready -h localhost -p 5432. Or systemctl status postgresql, docker ps | grep postgres. If it is down, start it."},
      {q: "What is the fix for ECONNREFUSED 127.0.0.1:5432?", a: "Postgres is not running on port 5432 locally. Either start Postgres (systemctl start postgresql), or the port is different (check postgresql.conf). If in Docker, use the container service name."},
      {q: "Should I retry on ECONNREFUSED?", a: "Yes for startup ordering (app starts before DB). No for permanent failures (wrong port, wrong host). Use exponential backoff with a retry limit."}
    ],
    related: ['eaddrinuse-address-already-in-use', 'javascript-heap-out-of-memory'],
    deepDive: [
      {
        heading: 'Reading the ECONNREFUSED message',
        blocks: [
          `The message "connect ECONNREFUSED 127.0.0.1:5432" has the host and port. 127.0.0.1:5432 means localhost port 5432 (Postgres default). ECONNREFUSED means the TCP SYN was rejected - the host is reachable but no process is listening.`,
          `Compare: ETIMEDOUT means no reply at all (firewall, wrong host). ECONNRESET means connection established then dropped. ECONNREFUSED means actively rejected - host up, port empty.`
        ]
      },
      {
        heading: 'Is the service running? systemctl, docker ps, pg_isready',
        blocks: [
          `Postgres: \`pg_isready -h localhost -p 5432\` returns "accepting connections" if up. \`systemctl status postgresql\` shows the service state. \`docker ps | grep postgres\` shows running containers.`,
          `Redis: \`redis-cli ping\` returns PONG. MySQL: \`mysqladmin ping\`. HTTP API: \`curl http://localhost:5000/health\`. If the command fails, the service is down - start it.`
        ]
      },
      {
        heading: 'Docker networking: localhost is not the host',
        blocks: [
          `Inside a Docker container, \`localhost\` refers to the container itself - not the host machine and not other containers. Connecting to \`localhost:5432\` from the app container tries to reach a Postgres inside the app container - which does not exist.`,
          `Use the service name from docker-compose.yml: \`postgres://user:pass@postgres:5432/db\`. Docker Compose provides DNS so \`postgres\` resolves to the postgres container's IP. For host access from a container: \`host.docker.internal\` (Docker Desktop).`
        ]
      },
      {
        heading: 'Retry with backoff for startup ordering',
        blocks: [
          `In docker-compose, \`depends_on\` only waits for the container to start - not for the service inside to be ready. Your app may start before Postgres accepts connections - ECONNREFUSED on the first query.`,
          `Add retry logic: try connecting, on ECONNREFUSED sleep 1 second and retry (up to 30 times). Or use \`wait-for-it.sh\` in the entrypoint. In Compose: \`depends_on: { postgres: { condition: service_healthy } }\` with a healthcheck.`
        ]
      }
    ],
    searchKeywords: ["econnrefused", "node econnrefused", "connect econnrefused 127.0.0.1", "nodejs econnrefused", "postgres econnrefused"]
  },
  {
    slug: 'cannot-use-import-statement-outside-module',
    title: "Fix Node.js: Cannot use import statement outside a module",
    exactMessage: "SyntaxError: Cannot use import statement outside a module",
    metaTitle: "Fix Node.js Cannot Use Import Statement Outside Module",
    metaDescription: "Fix Node.js 'Cannot use import statement outside a module'. Enable ESM with type: module, rename to .mjs, or use require. Real fixes for Node, Jest and Webpack.",
    shortAnswer: "Node.js 'Cannot use import statement outside a module' means your file uses ESM import syntax but Node is treating it as CommonJS. Fix by adding \"type\": \"module\" to package.json, renaming the file to .mjs, or switching to require(). If the error comes from a build tool (Jest, Webpack, ts-node), check that tool's ESM config - it has its own module handling.",
    cause: "Node.js has two module systems: CommonJS (require/module.exports - the default in .js files) and ESM (import/export - the default in .mjs files or .js when package.json has type: module). If a .js file uses import but package.json does not declare type: module, Node parses it as CommonJS and the import statement is a syntax error. The reverse also happens: using require in an ESM file throws 'require is not defined in ES module scope'. Build tools like Jest, Webpack, TypeScript and ts-node have their own module resolution - they may need their own ESM config even when Node is configured.",
    badCode: `// Wrong 1: import in a .js file without type: module
// package.json (no type field - defaults to commonjs)
// app.js
import express from 'express';
// SyntaxError: Cannot use import statement outside a module

// Wrong 2: ESM file but package.json has type: commonjs
// package.json
{
  "type": "commonjs"
}
// any .js file with import -> SyntaxError

// Wrong 3: require in an ESM file
// package.json: { "type": "module" }
// app.js
const express = require('express');
// ReferenceError: require is not defined in ES module scope

// Wrong 4: Jest with ESM - Jest has its own resolver
// jest.config.js (no transform for ESM)
// test.js with import -> SyntaxError in Jest

// Wrong 5: TypeScript compiled to CJS but source uses import
// tsconfig.json (module: commonjs)
// compiled output has require - but a dependency expects ESM`,
    goodCode: `// Fix 1: add type: module to package.json
// package.json
{
  "type": "module",
  "dependencies": { "express": "^4.18.0" }
}
// now all .js files are ESM - import works

// Fix 2: rename file to .mjs (per-file ESM)
// app.mjs
import express from 'express';
// .mjs is always ESM regardless of package.json

// Fix 3: rename file to .cjs (per-file CommonJS)
// app.cjs
const express = require('express');
// .cjs is always CommonJS even with type: module

// Fix 4: use require in a .js file (no type: module)
// app.js
const express = require('express');
// stay on CommonJS - simplest fix for legacy code

// Fix 5: Jest with ESM
// jest.config.js
export default {
  testEnvironment: 'node',
  transform: {},
  extensionsToTreatAsEsm: ['.js']
};
// or use Node's native test runner instead of Jest

// Fix 6: TypeScript with ESM
// tsconfig.json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "target": "ES2022"
  }
}

// Fix 7: import JSON in ESM (needs assert)
// import pkg from './package.json' assert { type: 'json' };
// or: const pkg = JSON.parse(await readFile('./package.json', 'utf-8'));`,
    steps: [
      "Read the error - it names the file with the import statement",
      "Check package.json for type: module - add it if missing (allows import in .js)",
      "Or rename the file to .mjs (per-file ESM) - no package.json change needed",
      "If the error is from a build tool (Jest, Webpack), configure that tool's ESM support",
      "If some files must stay CommonJS, use .cjs for them and .mjs for ESM",
      "For TypeScript, set module: ESNext and moduleResolution: bundler in tsconfig.json"
    ],
    faqs: [
      {q: "What is the difference between CommonJS and ESM?", a: "CommonJS uses require/module.exports and loads modules synchronously at runtime. ESM uses import/export and loads asynchronously at parse time. ESM is the modern standard - Node supports both, and a project can mix them with .mjs/.cjs extensions."},
      {q: "What does type: module in package.json do?", a: "It tells Node to treat all .js files in that package as ESM. Without it, .js defaults to CommonJS. .mjs is always ESM, .cjs is always CommonJS - regardless of package.json."},
      {q: "Why does Jest fail with import but Node works?", a: "Jest has its own module resolver and Babel transform. Even if Node is configured for ESM, Jest needs transform config. Add extensionsToTreatAsEsm: ['.js'] and transform: {} to jest.config.js, or use Node's native test runner."},
      {q: "Can I mix require and import in the same project?", a: "Not in the same file. But different files can use different systems with .cjs (CommonJS) and .mjs (ESM) extensions. ESM files can import CJS modules (default export is module.exports). CJS files cannot require ESM - use dynamic import() instead."},
      {q: "Why does require fail in an ESM file?", a: "ESM does not define require - it uses import. If you need a CommonJS module from ESM, use: import { createRequire } from 'module'; const require = createRequire(import.meta.url);"}
    ],
    related: ['cannot-find-module-express', 'err-ossl-evp-unsupported'],
    deepDive: [
      {
        heading: 'type: module vs .mjs vs .cjs',
        blocks: [
          `\`"type": "module"\` in package.json makes every .js file in that package ESM. Without it, .js defaults to CommonJS. \`.mjs\` is always ESM, \`.cjs\` is always CommonJS - regardless of package.json.`,
          `For a new project: add \`"type": "module"\` and use import everywhere. For a legacy project with mixed needs: keep type: commonjs, use .mjs only for new files. The extensions override package.json on a per-file basis.`
        ]
      },
      {
        heading: 'Jest, Webpack, TypeScript: they have their own module system',
        blocks: [
          `Even when Node is configured for ESM, Jest/Webpack/TS may still throw this error. Jest's resolver is separate - it uses babel-jest by default, which transforms .js as CommonJS. To run ESM in Jest: set extensionsToTreatAsEsm: ['.js'] and transform: {} in jest.config.js, or use node --experimental-vm-modules.`,
          `TypeScript: source uses ESM but compiles to CJS (module: commonjs) - the output uses require. If a package expects ESM, the import fails. Set module: ESNext in tsconfig.json. For ts-node: use \`ts-node --esm\` or the tsx loader.`
        ]
      },
      {
        heading: 'Mixing require and import: the createRequire bridge',
        blocks: [
          `ESM cannot use require directly. If you need a CommonJS module from ESM: \`import { createRequire } from 'module'; const require = createRequire(import.meta.url); const pkg = require('./package.json');\`` ,
          `The reverse (CJS requiring ESM) is harder - CJS cannot require ESM synchronously. Use dynamic import: \`const mod = await import('./esm-file.mjs')\`. The await makes the calling function async.`
        ]
      },
      {
        heading: 'package.json "exports": the modern entry point',
        blocks: [
          `If you maintain a package, "exports" controls what consumers can import: \`"exports": { ".": { "import": "./index.mjs", "require": "./index.cjs" } }\`. Dual packages ship both ESM and CJS.`,
          `Without "exports", consumers use "main" (CJS) and "module" (ESM). Modern packages set both. If your package is ESM-only, "type": "module" and no "main" CJS fallback - consumers must use import().`
        ]
      }
    ],
    searchKeywords: ["cannot use import statement outside a module", "node import statement error", "esm commonjs node", "type module package json", "cannot use import node"]
  },
  {
    slug: 'err-ossl-evp-unsupported',
    title: "Fix Node.js: ERR_OSSL_EVP_UNSUPPORTED",
    exactMessage: "Error: error:0308010C:digital envelope routines::unsupported",
    metaTitle: "Fix Node.js ERR_OSSL_EVP_UNSUPPORTED (OpenSSL 3)",
    metaDescription: "Fix Node.js ERR_OSSL_EVP_UNSUPPORTED after upgrading to Node 17+. Set legacy OpenSSL provider, upgrade webpack, or downgrade Node with real commands.",
    shortAnswer: "Node.js ERR_OSSL_EVP_UNSUPPORTED happens because Node 17+ uses OpenSSL 3, which blocks the legacy MD4 hash that Webpack 4 (and older tools) use by default. Fix by setting NODE_OPTIONS=--openssl-legacy-provider, upgrading Webpack to v5, or downgrading to Node 16. The error appears after a Node upgrade - the code did not change, the underlying OpenSSL did.",
    cause: "Node 17 (November 2021) upgraded from OpenSSL 1.1 to OpenSSL 3. OpenSSL 3 removed support for the legacy MD4 hash by default, for security. Webpack 4 - used by Create React App 4, older Vue CLI, older Angular CLI - uses MD4 for its internal chunk hashing. When Node 17+ runs Webpack 4, Webpack calls crypto.createHash('md4'), OpenSSL 3 rejects it, and the build fails with ERR_OSSL_EVP_UNSUPPORTED. Node 16 (OpenSSL 1.1) does not have this problem. The error only appears when running the build - dev server may work.",
    badCode: `// Wrong 1: Node 17+ running Webpack 4 (no legacy provider)
// $ npm run build
// Error: error:0308010C:digital envelope routines::unsupported
// at Error (native)
// ... webpack/lib/util/createHash.js ...
// code: 'ERR_OSSL_EVP_UNSUPPORTED'

// Wrong 2: package.json scripts without the flag
// package.json
{
  "scripts": {
    "build": "react-scripts build"
  }
}
// Node 17+ -> build fails

// Wrong 3: using older webpack in a monorepo
// webpack@4.46.0 in a dependency -> same error even on newer CRA

// Wrong 4: ts-node/esbuild with legacy crypto
// some plugins call crypto.createHash('md4') -> same OpenSSL error

// Wrong 5: CI/CD pipeline uses Node 18 while local uses Node 16
// local build works, CI fails -> confusing`,
    goodCode: `// Fix 1: enable legacy OpenSSL provider (quickest)
// macOS/Linux:
//   NODE_OPTIONS=--openssl-legacy-provider npm run build
// Windows (cmd):
//   set NODE_OPTIONS=--openssl-legacy-provider && npm run build
// Windows (PowerShell):
//   $env:NODE_OPTIONS="--openssl-legacy-provider"; npm run build

// Fix 2: add flag to package.json scripts (persistent)
{
  "scripts": {
    "start": "NODE_OPTIONS=--openssl-legacy-provider react-scripts start",
    "build": "NODE_OPTIONS=--openssl-legacy-provider react-scripts build"
  }
}

// Fix 3: use cross-env for cross-platform (Windows + Linux)
// npm install -D cross-env
{
  "scripts": {
    "build": "cross-env NODE_OPTIONS=--openssl-legacy-provider react-scripts build"
  }
}

// Fix 4: upgrade Webpack to v5 (proper fix)
// Webpack 5 uses xxhash64 by default - no MD4
// npm install webpack@5 webpack-cli@5
// For CRA: upgrade to react-scripts@5

// Fix 5: downgrade to Node 16 (temporary)
// nvm install 16 && nvm use 16
// Node 16 uses OpenSSL 1.1 - no legacy provider needed

// Fix 6: check what is calling crypto.createHash('md4')
// grep -r "createHash('md4')" node_modules/webpack/
// The call site tells you which package to upgrade`,
    steps: [
      "Confirm the error is ERR_OSSL_EVP_UNSUPPORTED - it happens on Node 17+ during build",
      "Quick fix: NODE_OPTIONS=--openssl-legacy-provider npm run build (test it works)",
      "Persistent fix: add cross-env NODE_OPTIONS=--openssl-legacy-provider to package.json scripts",
      "Proper fix: upgrade Webpack to v5 (Webpack 5 uses xxhash64 - no MD4). For CRA, upgrade react-scripts to v5",
      "Alternative: downgrade to Node 16 with nvm use 16 (uses OpenSSL 1.1)",
      "Check CI/CD: if local is Node 16 and CI is Node 18, align them or add the flag in CI env"
    ],
    faqs: [
      {q: "Why did this error only appear after I upgraded Node?", a: "Node 17+ uses OpenSSL 3 which blocks the legacy MD4 hash by default. Webpack 4 (used by Create React App 4 and older tools) calls crypto.createHash('md4') - OpenSSL 3 rejects it. The code did not change - the OpenSSL underneath did."},
      {q: "What does --openssl-legacy-provider do?", a: "It tells OpenSSL 3 to enable the legacy provider, which re-exposes MD4 and other old algorithms. It is a compatibility shim - it works but keeps old crypto available. Use it as a temporary fix while you upgrade Webpack."},
      {q: "Is --openssl-legacy-provider safe for production?", a: "It re-enables legacy crypto algorithms (MD4, MD5, RC4). For a build tool that only hashes chunk names, it is fine. Do not use it for actual security (TLS, password hashing). It affects the whole Node process."},
      {q: "How do I upgrade Webpack to v5?", a: "For Webpack CLI: npm install webpack@5 webpack-cli@5. For Create React App: npm install react-scripts@5 (CRA 5 uses Webpack 5). For Vue CLI: upgrade to @vue/cli@5. Check your build config for Webpack 4-only plugins - they may need updates."},
      {q: "Why does npm start work but npm run build fail?", a: "The dev server (webpack-dev-server) may not use MD4 chunk hashing, but the production build does. The error only fires on the build step. Same fix applies - the legacy provider flag or upgrade Webpack."}
    ],
    related: ['javascript-heap-out-of-memory', 'cannot-find-module-express'],
    deepDive: [
      {
        heading: 'OpenSSL 3 and the MD4 removal',
        blocks: [
          `OpenSSL 3 (2021) moved older crypto algorithms (MD4, MD5, RC4, DES) into a "legacy provider" that is disabled by default. The algorithms still exist but must be explicitly loaded. This is a security hardening - MD4 has been broken for decades.`,
          `Node 17 shipped with OpenSSL 3 (November 2021). Any tool calling crypto.createHash('md4') - like Webpack 4's chunk hashing - fails. Node 16 stayed on OpenSSL 1.1 and does not have this issue.`
        ]
      },
      {
        heading: 'Webpack 4 vs 5: the proper fix',
        blocks: [
          `Webpack 5 (2020) replaced MD4 with xxhash64 for chunk hashing - no OpenSSL dependency. Upgrading is the real fix. For Create React App: react-scripts@5 (released 2022) uses Webpack 5.`,
          `For libraries: upgrade webpack to 5.x, then upgrade plugins that target Webpack 4. Some plugins never updated - check their peerDependencies. If a critical plugin is Webpack 4 only, the legacy provider flag is the escape hatch.`
        ]
      },
      {
        heading: 'NODE_OPTIONS: how to set it persistently',
        blocks: [
          `Command line: \`NODE_OPTIONS=--openssl-legacy-provider npm run build\`. In package.json: \`"build": "NODE_OPTIONS=--openssl-legacy-provider react-scripts build"\` - works on macOS/Linux, fails on Windows cmd.`,
          `Cross-platform: install \`cross-env\` and use \`"build": "cross-env NODE_OPTIONS=--openssl-legacy-provider react-scripts build"\`. This works on Windows PowerShell, cmd, bash, macOS. Recommended for team projects.`
        ]
      },
      {
        heading: 'CI/CD mismatch: local vs pipeline',
        blocks: [
          `A common confusion: local build works because local Node is 16, CI fails because CI uses Node 18. Check \`node --version\` in both places. Add \`.nvmrc\` with the Node version to keep them in sync.`,
          `In GitHub Actions: \`actions/setup-node@v4\` with \`node-version: 16\`. In Vercel: set Node version in project settings. In Netlify: \`.nvmrc\` or \`NODE_VERSION\` env var. Align them - or add the legacy provider flag in CI.`
        ]
      }
    ],
    searchKeywords: ["err_ossl_evp_unsupported", "digital envelope routines unsupported", "node openssl legacy provider", "node 17 webpack error", "error 0308010c digital envelope"]
  },
  {
    slug: 'cannot-find-module-express',
    title: "Fix Node.js: Cannot find module 'express'",
    exactMessage: "Error: Cannot find module 'express'\nRequire stack:\n- /path/to/project/app.js",
    metaTitle: "Fix Node.js Cannot Find Module 'express'",
    metaDescription: "Fix Node.js 'Cannot find module express'. Install the package, check node_modules, fix wrong working directory and verify package.json with real commands.",
    shortAnswer: "Node.js 'Cannot find module express' means the express package is not installed in node_modules where Node is looking. Fix by running npm install express in the project root, checking that you are in the right directory (where package.json is), and verifying with npm ls express. The package may be installed in a different directory, missing from package.json, or node_modules is corrupted.",
    cause: "When Node executes require('express'), it searches node_modules up the directory tree from the current file. If no express directory exists in any node_modules, Node throws MODULE_NOT_FOUND. Common causes: npm install was never run in this directory (fresh clone), the package.json does not list express (installed without --save in old npm), you are running node from a different directory than where node_modules lives, node_modules is corrupted or partially installed, or express is installed globally but not locally (Node does not search global by default).",
    badCode: `// Wrong 1: express never installed
// $ git clone repo && cd repo
// $ node app.js
// Error: Cannot find module 'express'
// (no npm install was run -> node_modules is empty)

// Wrong 2: running from a different directory
// $ cd /home/user
// $ node /home/user/my-app/app.js
// Error: Cannot find module 'express'
// (node_modules is in /home/user/my-app/, not /home/user/)

// Wrong 3: express installed globally
// $ npm install -g express
// app.js: require('express') -> Cannot find module
// (Node does not search global npm by default)

// Wrong 4: package.json missing express
// package.json: { "dependencies": {} }  // express not listed
// $ npm install  // does not install express
// $ node app.js  // Cannot find module 'express'

// Wrong 5: corrupted node_modules
// $ rm -rf node_modules  // deleted, forgot to reinstall
// $ node app.js  // Cannot find module 'express'`,
    goodCode: `// Fix 1: install express in the project root
// $ cd /path/to/project  // where package.json lives
// $ npm install express
// $ node app.js

// Fix 2: verify package.json lists express
{
  "dependencies": {
    "express": "^4.18.2"
  }
}

// Fix 3: run node from the project root
// $ pwd  // should be the project root
// $ ls package.json  // should exist
// $ node app.js

// Fix 4: verify express is installed
// $ npm ls express
// should show: express@4.18.2

// Fix 5: clean reinstall (fixes corrupted node_modules)
// $ rm -rf node_modules package-lock.json
// $ npm install
// $ node app.js

// Fix 6: use npx to run with local binaries
// $ npx express --version
// (uses local node_modules/.bin if present)

// Fix 7: for global CLI, use npx instead
// $ npx create-express-app myapp
// (downloads and runs - no global install needed)

// Fix 8: check NODE_PATH env if using custom paths
// NODE_PATH=./custom/node_modules node app.js
// (not recommended - fix the install instead)`,
    steps: [
      "Confirm you are in the project root: pwd should show the directory with package.json",
      "Run npm install express - installs and adds to package.json dependencies",
      "Verify with npm ls express - should show the installed version",
      "If express is in package.json but missing from node_modules, run npm install",
      "Clean reinstall: rm -rf node_modules package-lock.json && npm install",
      "Check Node version - express 4 needs Node 14+; express 5 needs Node 18+"
    ],
    faqs: [
      {q: "What does MODULE_NOT_FOUND mean in Node.js?", a: "Node could not find the module you are trying to require. The search starts at the current file's directory, then goes up the tree looking for node_modules. If no match is found anywhere, MODULE_NOT_FOUND is thrown."},
      {q: "Why does express work in one terminal but not another?", a: "Different working directory. Node searches node_modules relative to the current file's location and its parent directories. If you run from /home/user instead of /home/user/my-app, node_modules is not found. Always cd into the project root."},
      {q: "Should I install express globally?", a: "No - express is a library (imported by your code), not a CLI tool. Libraries must be installed locally (npm install express). Global installs are for CLI tools like create-react-app or nodemon."},
      {q: "How do I fix it in a monorepo?", a: "In a monorepo, the app's package.json should list express as a dependency. Run npm install from the app's workspace. If express is only at the root, the app's node resolution may not find it. Verify with npm ls express from the app's directory."},
      {q: "Why does npm ls express show 'missing'?", a: "The package.json lists express but node_modules does not contain it. Run npm install - it installs everything in package.json. If npm ls shows 'invalid', the version in package.json does not match node_modules - reinstall."}
    ],
    related: ['err-ossl-evp-unsupported', 'cannot-use-import-statement-outside-module'],
    deepDive: [
      {
        heading: 'npm ls express: the first diagnostic',
        blocks: [
          `Run \`npm ls express\` from the project root. If it prints \`express@4.18.2\`, the package is installed. If it prints \`└── express@(empty)\` or \`missing\`, it is not - run \`npm install\`.`,
          `If it shows multiple versions (e.g. express@3 and express@4), you have a version conflict. Check which one your code resolves to. In a monorepo, the root may have one version and the app another.`
        ]
      },
      {
        heading: 'Working directory: the silent killer',
        blocks: [
          `Node resolves modules from the file's location, not the CWD. If you run \`node /home/user/my-app/app.js\` from \`/home/user\`, Node searches \`/home/user/my-app/node_modules\` - which is correct. But if you run \`node app.js\` from \`/home/user\`, it searches \`/home/user/node_modules\` - which does not exist.`,
          `Always \`cd\` into the project root before running node. Or use \`npm start\` / \`npm run dev\` which sets up the environment from the package.json scripts.`
        ]
      },
      {
        heading: 'Express 4 vs 5: version requirements',
        blocks: [
          `Express 4 works on Node 0.10+ (though modern versions need Node 14+ for some features). Express 5 (released 2024) requires Node 18+. If you install express@5 on Node 14, you may see weird errors - not MODULE_NOT_FOUND but runtime issues.`,
          `Check \`npm ls express\` output for the version. If express@5 is installed on Node 14, downgrade: \`npm install express@4\`. Or upgrade Node to 18+.`
        ]
      },
      {
        heading: 'Global vs local: why npx works but node does not',
        blocks: [
          `\`npm install -g express\` puts express in the global node_modules (e.g. /usr/local/lib/node_modules). Node does not search global by default - only local node_modules up the tree. So \`require('express')\` fails.`,
          `The \`npx\` command downloads and runs a package temporarily (in a cache). For CLI tools, use npx: \`npx express-generator\` - no global install needed. For libraries in your code, always local install.`
        ]
      }
    ],
    searchKeywords: ["cannot find module express", "node express module not found", "express module missing", "nodejs cannot find module", "express require error"]
  },
  {
    slug: 'maximum-call-stack-size-exceeded',
    title: "Fix Node.js: Maximum call stack size exceeded",
    exactMessage: "RangeError: Maximum call stack size exceeded",
    metaTitle: "Fix Node.js Maximum Call Stack Size Exceeded",
    metaDescription: "Fix Node.js 'Maximum call stack size exceeded'. Find the infinite recursion or circular call, add a base case, or fix large spreads with real code.",
    shortAnswer: "Node.js 'Maximum call stack size exceeded' means a function called itself (directly or indirectly) more times than the call stack can hold - usually infinite recursion without a base case. Or you spread too many arguments (fn(...bigArray)), built an enormous object spread, or had a circular reference. Fix by adding a base case to recursion, breaking the cycle, or using a loop instead of recursion.",
    cause: "The call stack holds one frame per active function call. Node's default stack limit is about 10,000-15,000 frames depending on the platform. If a function calls itself without a base case, or two functions call each other in a cycle, the stack fills and Node throws this RangeError. Beyond recursion, common causes: spreading a very large array into function arguments (Math.max(...millionItems)), deep object spread (const copy = {...bigObject}), JSON.stringify on a circular object, or a getter/setter that triggers itself. In React it can be an infinite useEffect loop - but React usually throws 'Maximum update depth' first.",
    badCode: `// Wrong 1: recursion with no base case
function count(n) {
  return count(n + 1);  // never stops
}
count(0);
// RangeError: Maximum call stack size exceeded

// Wrong 2: recursion with wrong base case
function factorial(n) {
  if (n === 0) return 1;
  return n * factorial(n);  // forgot n - 1 -> infinite
}
factorial(5);

// Wrong 3: mutual recursion (A calls B, B calls A)
function a() { return b(); }
function b() { return a(); }
a();  // circular call, no base

// Wrong 4: spreading a huge array
const big = new Array(200000).fill(0);
Math.max(...big);
// RangeError: Maximum call stack size exceeded
// each element is an argument frame on the stack

// Wrong 5: JSON.stringify on circular object
const obj = {};
obj.self = obj;
JSON.stringify(obj);
// TypeError: Converting circular structure to JSON
// (different error but often appears alongside)

// Wrong 6: getter recursion
const o = {
  get x() { return this.x; }  // reads itself
};
o.x;  // RangeError`,
    goodCode: `// Fix 1: add a base case
function count(n) {
  if (n >= 10) return n;
  return count(n + 1);
}
count(0);  // returns 10

// Fix 2: fix the recursive step
function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
factorial(5);  // 120

// Fix 3: break the mutual recursion with a base case
function a(n) {
  if (n <= 0) return 0;
  return b(n - 1);
}
function b(n) {
  if (n <= 0) return 0;
  return a(n - 1);
}
a(5);

// Fix 4: use a loop instead of spread
const big = new Array(200000).fill(0);
let max = -Infinity;
for (const v of big) if (v > max) max = v;
// no stack limit hit

// Fix 5: for very large operations, use .apply with array
Math.max.apply(null, big);  // may still hit limits
// better: reduce
const max2 = big.reduce((m, v) => v > m ? v : m, -Infinity);

// Fix 6: handle circular JSON
const seen = new WeakSet();
JSON.stringify(obj, (key, value) => {
  if (typeof value === 'object' && value !== null) {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);
  }
  return value;
});

// Fix 7: for deep recursion, use iteration (e.g. tree traversal)
function sumTree(node) {
  let sum = 0;
  const stack = [node];
  while (stack.length) {
    const n = stack.pop();
    if (!n) continue;
    sum += n.value;
    if (n.left) stack.push(n.left);
    if (n.right) stack.push(n.right);
  }
  return sum;
}`,
    steps: [
      "Read the stack trace - it names the function that recursed (often 10,000+ identical lines)",
      "Search that function for a recursive call (it calls itself) and check for a base case",
      "If recursion is intentional, verify the base case triggers - add a console.log to trace",
      "If two functions call each other (mutual recursion), check both for base cases",
      "If it is a large spread (...arr), replace with a loop or reduce",
      "For deep recursion (tree traversal, nested data), convert to iteration with an explicit stack"
    ],
    faqs: [
      {q: "How many calls can Node handle before the stack overflows?", a: "About 10,000-15,000 frames on 64-bit Linux, less on some platforms. The exact number depends on frame size. If you need more, restructure as iteration - do not raise the limit (--stack-size risks a segfault)."},
      {q: "Why does my recursion fail even with a base case?", a: "The base case may never trigger - e.g. factorial(5) that calls factorial(5) instead of factorial(4). Or the base case compares wrong values (n === 0 when n is a string '0'). Add a console.log to see the actual arguments."},
      {q: "What is mutual recursion?", a: "Two or more functions calling each other in a cycle: A calls B, B calls A. Without base cases in both, the stack fills. This is common in parsers and state machines - add proper exit conditions."},
      {q: "Why does Math.max(...bigArray) fail?", a: "The spread operator passes each element as a separate argument - each one becomes a frame on the call stack. For 100,000+ items, the stack overflows. Use .reduce() or a loop instead - both handle large arrays without recursion."},
      {q: "Can I increase the stack size?", a: "node --stack-size=2000 increases it (values are in KB). But this risks a native stack overflow (segfault) - Node recommends fixing the code instead. Convert deep recursion to iteration with an explicit stack array."}
    ],
    related: ['javascript-heap-out-of-memory', 'unhandled-promise-rejection'],
    deepDive: [
      {
        heading: 'Reading the stack trace: 10,000 identical lines',
        blocks: [
          `The error output shows the same function name repeated thousands of times. The last few frames before the RangeError show the function that recursed. Scroll to the top of the trace - it shows the initial call.`,
          `If the function name is not yours (e.g. inside a library), the library is recursing. Common: a parser with a circular grammar, a Vue/React component that re-renders itself, or a data transformer on cyclic data. Check the input.`
        ]
      },
      {
        heading: 'Iteration vs recursion: when to switch',
        blocks: [
          `Any recursion can be rewritten as iteration with an explicit stack. For tree traversal: \`const stack = [root]; while (stack.length) { const n = stack.pop(); ... }\`. For deep directory walks: use \`fs.readdirSync\` with recursion - or better, \`fs.promises.opendir\`.`,
          `Use recursion when the depth is bounded (a few levels - like a nested config). Use iteration when the depth could be unbounded (a linked list of unknown length, a tree from user data). The rule: if you cannot guarantee a small depth, iterate.`
        ]
      },
      {
        heading: 'Large spreads: ...arr in function calls',
        blocks: [
          `\`Math.max(...arr)\` and \`fn(...arr)\` translate to \`Math.max(arr[0], arr[1], ...)\` - each element is an argument, each argument is a stack frame. For 100,000 elements, the stack overflows.`,
          `Fix: \`arr.reduce((m, v) => Math.max(m, v), -Infinity)\` - constant stack depth. \`Math.max.apply(null, arr)\` still spreads internally - also overflows for very large arrays. Reduce is the safe pattern.`
        ]
      },
      {
        heading: 'Circular references: JSON and object spread',
        blocks: [
          `\`JSON.stringify(circularObj)\` throws a different error (TypeError: Converting circular structure to JSON) - but object spread {...circularObj} can also fail with Maximum call stack in some engines. Check for cycles with a WeakSet before stringify or deep clone.`,
          `Fix JSON: pass a replacer with a WeakSet to detect cycles. For deep clone, use \`structuredClone()\` (Node 17+) - it handles cycles natively and is much faster than JSON round-trip.`
        ]
      }
    ],
    searchKeywords: ["maximum call stack size exceeded", "node rangeerror call stack", "maximum call stack nodejs", "stack overflow node", "infinite recursion node"]
  },
  {
    slug: 'eacces-permission-denied',
    title: "Fix Node.js: EACCES permission denied",
    exactMessage: "Error: EACCES: permission denied, open '/path/to/file'",
    metaTitle: "Fix Node.js EACCES Permission Denied Error",
    metaDescription: "Fix Node.js EACCES permission denied. Check file ownership, fix chmod, run on correct port, or use sudo. Real commands for file, port and directory permissions.",
    shortAnswer: "Node.js EACCES means the operating system denied access to a file, directory, or port. For files: the process does not have read/write permission on the path. For ports: binding to ports below 1024 requires root (or CAP_NET_BIND_SERVICE). Fix with chmod, chown, correct port, or running the process with the right user - not by running everything as root.",
    cause: "EACCES is an OS-level permission error - Node asked for an operation the user is not allowed to perform. Causes: the file is owned by another user (root) and mode 600 (read/write only by owner), the directory does not have write permission (writing a file inside), the process is running as a non-root user and tries to bind port 80, a file created by root (sudo npm install sometimes) is now owned by root, or the Docker container runs as a different UID than the volume owner. On Linux, port binding is a capability - ports below 1024 are privileged.",
    badCode: `// Wrong 1: file owned by root, app runs as non-root
// $ sudo touch /var/data/file.txt  // owned by root, mode 644
// app.js:
//   fs.writeFileSync('/var/data/file.txt', 'x');
// Error: EACCES: permission denied, open '/var/data/file.txt'

// Wrong 2: directory does not allow writes
// $ ls -ld /var/log/myapp
// drwxr-xr-x root root  // no write for non-root
// app.js:
//   fs.writeFileSync('/var/log/myapp/log.txt', 'x');
// Error: EACCES

// Wrong 3: binding to port 80 as non-root
// app.js:
//   app.listen(80);
// Error: listen EACCES: permission denied 0.0.0.0:80
// (ports < 1024 require root or CAP_NET_BIND_SERVICE)

// Wrong 4: sudo npm install leaves root-owned node_modules
// $ sudo npm install
// $ ls -ld node_modules  // owned by root
// $ npm run build  // runs as user -> cannot write to node_modules -> EACCES

// Wrong 5: Docker volume mounted with different UID
// container runs as uid 1000, volume owned by uid 1001
// app writes to volume -> EACCES`,
    goodCode: `// Fix 1: fix file permissions (add write for your user/group)
// $ chmod u+w /var/data/file.txt  // owner write
// $ chmod 644 /var/data/file.txt  // rw-r--r--

// Fix 2: fix ownership (give the file to your user)
// $ sudo chown $(whoami) /var/data/file.txt
// $ sudo chown $(whoami) /var/data

// Fix 3: fix directory write permission
// $ chmod u+w /var/log/myapp
// $ chmod 755 /var/log/myapp  // rwxr-xr-x

// Fix 4: port 80 as non-root - use a higher port
// app.listen(3000);
// Behind a reverse proxy (nginx, Caddy), port 80 -> 3000

// Fix 5: allow binding to port 80 without root
// $ sudo setcap 'cap_net_bind_service=+ep' $(which node)
// (grants only port-binding capability, not full root)

// Fix 6: fix root-owned node_modules
// $ sudo chown -R $(whoami):$(whoami) node_modules
// better: never run sudo npm install - reinstall as user
// $ rm -rf node_modules && npm install

// Fix 7: Docker - match UIDs
// Dockerfile:
//   USER node  // the official node image has a 'node' user
// docker run -u $(id -u):$(id -g) ...

// Fix 8: check effective permissions
// $ stat /path/to/file  // owner, group, mode
// $ namei -l /path/to/file  // permissions of every parent dir`,
    steps: [
      "Read the error - it names the file or the port (e.g. EACCES: open '/path/file' or listen EACCES: port 80)",
      "For files: check permissions with stat /path/file - owner, group, mode",
      "Fix write permission: chmod u+w /path/file or chown $(whoami) /path/file",
      "For directory write: check ls -ld /parent - the directory needs write for your user",
      "For ports below 1024: use a higher port (3000, 8080) behind a reverse proxy, or setcap CAP_NET_BIND_SERVICE",
      "If sudo npm install left root-owned files: chown -R $(whoami) node_modules package-lock.json"
    ],
    faqs: [
      {q: "Why does EACCES happen on a file I just created?", a: "If you created it with sudo or another process (a Docker volume, a cron job) it may be owned by root. Your current user cannot write. Run ls -l /path/file to see the owner - it is likely root. Fix with chown $(whoami) /path/file."},
      {q: "Why can't I listen on port 80?", a: "Ports below 1024 are privileged on Linux/macOS - only root (or a process with CAP_NET_BIND_SERVICE) can bind. Run the app on 3000 and use nginx or Caddy to proxy port 80 to 3000, or setcap the node binary."},
      {q: "Is it safe to run my app with sudo?", a: "No. Running as root means the app can modify anything on the system - a remote code execution bug becomes full system compromise. Fix the permissions or use a reverse proxy instead."},
      {q: "Why did sudo npm install break my project?", a: "sudo creates files owned by root. Your user cannot modify them later - EACCES on write. Fix: sudo chown -R $(whoami) node_modules package-lock.json. Prevent: use nvm or a Node version manager that does not need sudo, and never run sudo npm install."},
      {q: "How do I fix EACCES in Docker?", a: "The container's user UID must match the volume owner. Add USER node to the Dockerfile (the node image has a 'node' user with UID 1000), or run with --user $(id -u):$(id -g). Check container's id with docker exec <c> id."}
    ],
    related: ['econnrefused-connect-error', 'err-http-headers-sent'],
    deepDive: [
      {
        heading: 'stat and namei: see the real permissions',
        blocks: [
          `\`stat /path/file\` prints owner, group, and mode (e.g. -rw-r--r--). Owner = user, group = group - if your user is neither, write is denied. \`namei -l /path/file\` shows every parent directory's permissions - a missing write on a parent blocks file creation.`,
          `Use \`id\` to see your effective user and groups. If you are in the file's group and the group has write (e.g. -rw-rw-r--), you can write. Otherwise fix with chmod or chown.`
        ]
      },
      {
        heading: 'Port 80 without root: reverse proxy or setcap',
        blocks: [
          `Standard pattern: app listens on 3000, nginx (or Caddy) listens on 80/443 and proxies to localhost:3000. The reverse proxy runs as root (or has CAP_NET_BIND_SERVICE), the app runs as normal user.`,
          `Alternative: \`sudo setcap 'cap_net_bind_service=+ep' $(which node)\` - grants only the port-binding capability, not full root. Run node as user, listen on 80. This is safer than sudo for the app process, though still grants a specific capability.`
        ]
      },
      {
        heading: 'The sudo npm install trap',
        blocks: [
          `Running \`sudo npm install\` creates node_modules owned by root. Later, \`npm install <new-package>\` or \`npm run build\` writes to node_modules - EACCES for your user.`,
          `Fix: \`sudo chown -R $(whoami):$(whoami) node_modules package-lock.json\`. Prevent: never run sudo npm. If you get EACCES on npm install globally, fix npm's prefix: \`npm config set prefix ~/.npm-global\` (per-user), not sudo.`
        ]
      },
      {
        heading: 'Docker: UID mismatch with volumes',
        blocks: [
          `A container runs as some UID (often root or 1000). A host volume is owned by another UID. When the container writes to the volume, the OS checks - UID mismatch -> EACCES.`,
          `Fix: run container with the host user: \`docker run -u $(id -u):$(id -g) ...\`. In Dockerfile: \`USER node\` (official image has node:1000). Or on the host: \`sudo chown -R 1000:1000 ./data\` to match the container user.`
        ]
      }
    ],
    searchKeywords: ["eacces permission denied", "node eacces", "nodejs permission denied", "npm eacces", "nodejs port 80 eacces"]
  },
  {
    slug: 'err-require-esm',
    title: "Fix Node.js: ERR_REQUIRE_ESM (require() of ES Module)",
    exactMessage: "Error [ERR_REQUIRE_ESM]: require() of ES Module /path/to/node_modules/chalk/source/index.js from /path/to/app.js not supported.",
    metaTitle: "Fix Node.js ERR_REQUIRE_ESM (require of ES Module)",
    metaDescription: "Fix Node.js ERR_REQUIRE_ESM. CommonJS require() cannot load ESM-only packages. Use dynamic import(), downgrade the package, or migrate to ESM with real code.",
    shortAnswer: "Node.js ERR_REQUIRE_ESM means your CommonJS code called require() on a package that only ships ESM (like chalk 5, node-fetch 3, got 12). CommonJS cannot synchronously require an ES module. Fix by using dynamic import() (await import('pkg')), downgrading to an older CJS version of the package (chalk@4, node-fetch@2), or migrating your whole project to ESM with type: module in package.json.",
    cause: "Node.js has two module systems. CommonJS (require) loads synchronously at runtime; ESM (import) loads asynchronously at parse time. CommonJS cannot require ESM synchronously - the spec forbids it. When a package publishes only ESM (its package.json has type: module and no CJS fallback), require('pkg') from a CommonJS file fails with ERR_REQUIRE_ESM. Node 22 added experimental require(esm) support but it is not default for all cases. Common offenders: chalk 5, node-fetch 3, got 12+, nanoid 4+, execa 6+, ora 6+, and most newer utility packages.",
    badCode: `// Wrong 1: CommonJS requiring an ESM-only package
// app.js (CommonJS - package.json has no type: module)
const chalk = require('chalk');  // chalk 5 is ESM-only
// Error [ERR_REQUIRE_ESM]: require() of ES Module chalk not supported

// Wrong 2: node-fetch v3 requires ESM
const fetch = require('node-fetch');
// node-fetch 3+ is ESM-only -> ERR_REQUIRE_ESM

// Wrong 3: got 12+ in a CJS app
const got = require('got');
// got 12+ is ESM-only -> ERR_REQUIRE_ESM

// Wrong 4: trying to force it with default
const chalk = require('chalk').default;
// still ERR_REQUIRE_ESM - the require itself fails

// Wrong 5: TypeScript compiled to CJS requiring an ESM lib
// tsconfig.json: "module": "commonjs"
// compiled output uses require -> same error at runtime`,
    goodCode: `// Fix 1: use dynamic import() inside async function
async function main() {
  const { default: chalk } = await import('chalk');
  console.log(chalk.green('hello'));
}
main().catch(console.error);
// dynamic import() is async but works from CommonJS

// Fix 2: downgrade to a CJS version of the package
// npm install chalk@4
// npm install node-fetch@2
// npm install got@11
// check package.json "type" of the version you are installing
// chalk 4 = CJS, chalk 5 = ESM
// node-fetch 2 = CJS, node-fetch 3 = ESM

// Fix 3: migrate the project to ESM
// package.json
{
  "type": "module"
}
// app.js (now ESM)
import chalk from 'chalk';
import fetch from 'node-fetch';

// Fix 4: if only one file needs ESM, rename it to .mjs
// script.mjs
import chalk from 'chalk';
// run: node script.mjs

// Fix 5: use a CJS-compatible alternative
// chalk -> kleur (CJS + ESM)
// node-fetch -> axios (CJS + ESM)
// nanoid -> cuid (CJS)

// Fix 6: dynamic import helper for one-off use
function loadChalk() {
  return import('chalk').then(m => m.default);
}
loadChalk().then(chalk => console.log(chalk.blue('hello')));`,
    steps: [
      "Read the error - it names the ESM package that require() cannot load (e.g. chalk)",
      "Check the package version - chalk 5, node-fetch 3, got 12+ are ESM-only",
      "Quick fix: downgrade - npm install chalk@4 or node-fetch@2 or got@11",
      "Better fix for one-off use: await import('chalk') inside an async function",
      "Long-term fix: add type: module to package.json and switch to import everywhere",
      "For a mixed codebase: rename ESM files to .mjs, keep CJS files as .cjs"
    ],
    faqs: [
      {q: "What is ERR_REQUIRE_ESM?", a: "Node's error when CommonJS require() tries to load an ES module. The two module systems are incompatible for synchronous require - the fix is dynamic import(), downgrade, or full ESM migration."},
      {q: "Which popular packages are ESM-only?", a: "chalk 5+, node-fetch 3+, got 12+, nanoid 4+, execa 6+, ora 6+, boxen 6+, ink 4+, and many newer utilities. Check a package's package.json - if it has type: module and no main pointing to CJS, it is ESM-only."},
      {q: "Can I use require() with ESM in Node 22?", a: "Node 22 added experimental require(esm) - enabled by default since 22.12. It works for ESM modules with no top-level await. Not all cases are covered. For older Node versions, it does not work at all."},
      {q: "How do I use chalk 5 in a CJS project?", a: "Use dynamic import: const { default: chalk } = await import('chalk'). The await must be inside an async function. Or downgrade: npm install chalk@4 which is CJS."},
      {q: "What is the difference between import() and require()?", a: "require() is synchronous, returns the module immediately. import() is asynchronous, returns a Promise that resolves to the module. Inside CommonJS, only import() works for ESM packages - require() throws ERR_REQUIRE_ESM."}
    ],
    related: ['cannot-use-import-statement-outside-module', 'cannot-find-module-express'],
    deepDive: [
      {
        heading: 'Checking if a package is ESM-only',
        blocks: [
          `Open the package's \`package.json\` in node_modules. If it has \`"type": "module"\` and no \`"main\`" pointing to a CJS file, it is ESM-only. Some packages dual-publish with \`"exports": { "import": ..., "require": ... }\` - those work with both.`,
          `Quick check: \`node -e "console.log(require.resolve('chalk/package.json'))"\` then read the JSON. Or just check the changelog - chalk 5, node-fetch 3, got 12 all document the ESM-only switch.`
        ]
      },
      {
        heading: 'Dynamic import() as the bridge',
        blocks: [
          `Inside a CommonJS file: \`const { default: chalk } = await import('chalk');\`. The await needs to be inside an async function or a top-level async IIFE in older Node.`,
          `In Node 14.8+: top-level await works in ESM only. In CommonJS, wrap in an async function: \`(async () => { const { default: chalk } = await import('chalk'); ... })()\`. This is the simplest fix for one-off ESM dependencies.`
        ]
      },
      {
        heading: 'Full migration to ESM: the checklist',
        blocks: [
          `Add \`"type": "module"\` to package.json. Change every \`require('x')\` to \`import x from 'x'\` (or named imports). Change \`module.exports = x\` to \`export default x\`. Add \`.js\` extensions to relative imports (ESM requires them): \`import './utils.js'\`.`,
          `Handle __dirname and __filename: in ESM they do not exist. Use \`import.meta.url\`: \`const __dirname = path.dirname(fileURLToPath(import.meta.url))\`. This is the most common migration blocker.`
        ]
      },
      {
        heading: 'Downgrading: check the version map',
        blocks: [
          `chalk: v4 is CJS, v5+ is ESM. node-fetch: v2 is CJS, v3+ is ESM. got: v11 is CJS, v12+ is ESM. nanoid: v3 is CJS, v4+ is ESM. execa: v5 is CJS, v6+ is ESM. ora: v5 is CJS, v6+ is ESM.`,
          `Pin the CJS version in package.json: \`"chalk": "^4.1.2"\`. This is a temporary fix - security updates may stop. For new projects, go straight to ESM.`
        ]
      }
    ],
    searchKeywords: ["err_require_esm", "require of es module", "node err require esm", "chalk 5 require error", "node-fetch esm error"]
  },
  {
    slug: 'etimedout-connection-timeout',
    title: "Fix Node.js: ETIMEDOUT connection timed out",
    exactMessage: "Error: connect ETIMEDOUT 203.0.113.5:443",
    metaTitle: "Fix Node.js ETIMEDOUT Connection Timed Out",
    metaDescription: "Fix Node.js ETIMEDOUT connect timeout. Check network, firewall, DNS, timeouts and Docker networking. Real commands and code fixes for API and DB timeouts.",
    shortAnswer: "Node.js ETIMEDOUT means the TCP connection attempt never got a reply - the host was unreachable, a firewall silently dropped the packet, or the server never accepted the connection. Unlike ECONNREFUSED (actively rejected), ETIMEDOUT means no answer at all. Fix by checking the host is reachable (ping, telnet), verifying the port (not blocked by a firewall), increasing the client timeout for slow networks, or fixing Docker/VPC routing.",
    cause: "When Node calls net.connect(), the OS sends a TCP SYN and waits for a SYN-ACK. If neither arrives within the OS timeout (about 60-130 seconds on Linux), the connection fails with ETIMEDOUT. Causes: the remote host is down, a firewall drops SYN packets silently (DROP rule, not REJECT), the wrong IP address or hostname (DNS pointing to unreachable host), the service is behind a VPC that the client cannot reach, or a Docker container that cannot route to the target network. ETIMEDOUT is different from ECONNREFUSED (host is up but the port is closed).",
    badCode: `// Wrong 1: target host is unreachable (network down or firewall)
fetch('https://api.example.com/data');
// Error: connect ETIMEDOUT 203.0.113.5:443

// Wrong 2: wrong IP in the connection string
new Pool({ host: '10.0.2.15', port: 5432 });
// if 10.0.2.15 is not in the current VPC -> ETIMEDOUT

// Wrong 3: Docker container cannot reach the host network
fetch('http://localhost:5000/api');
// from inside container, localhost is container, not host
// -> tries to connect to container's own port -> usually ECONNREFUSED
// but if the container's DNS resolves differently -> could be ETIMEDOUT

// Wrong 4: firewall drops SYN silently
// server has iptables DROP rule for port 443 -> no response -> ETIMEDOUT

// Wrong 5: no timeout set on client
// default Node fetch waits forever (or OS timeout ~130s)
// slow endpoint leads to huge wait times

// Wrong 6: DNS resolves to a different IP
// dns.lookup returns one of multiple IPs - some unreachable
// fetch picks the bad IP -> ETIMEDOUT`,
    goodCode: `// Fix 1: verify the target is reachable
// $ ping -c 3 api.example.com
// $ nc -zv api.example.com 443
// $ curl -v https://api.example.com/data
// If ping fails -> network/host issue. If nc/curl fails -> firewall/port.

// Fix 2: check the exact host and port
// console.log(new URL('https://api.example.com/data').hostname)
// compare with the error (e.g. 203.0.113.5:443)

// Fix 3: set explicit timeouts on fetch
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 5000);
fetch('https://api.example.com/data', { signal: controller.signal })
  .then(r => r.json())
  .catch(err => {
    if (err.name === 'AbortError') console.error('Request timed out');
    else console.error(err);
  })
  .finally(() => clearTimeout(timeout));

// Fix 4: axios timeout (per request or default)
const axios = require('axios');
const client = axios.create({ timeout: 5000 });
// or axios.get(url, { timeout: 5000 })

// Fix 5: for databases, set connectTimeout
new Pool({ host: '...', port: 5432, connectionTimeoutMillis: 5000 });

// Fix 6: Docker - use the right host
// app in container A, API on host machine
// host.docker.internal (Docker Desktop) or the host's IP
fetch('http://host.docker.internal:5000/api');

// Fix 7: retry with exponential backoff for transient timeouts
async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
      return await r.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(r => setTimeout(r, 1000 * 2 ** i));
    }
  }
}`,
    steps: [
      "Read the error - it names the target host:port (e.g. 203.0.113.5:443)",
      "Test reachability from the same machine: ping <host>, then nc -zv <host> <port>, then curl -v <url>",
      "If ping fails -> DNS or network issue. If ping works but nc fails -> firewall drops the port (DROP rule)",
      "Check the connection string - correct host, port, and protocol (http vs https)",
      "Set an explicit timeout on fetch/axios/DB client so hangs fail fast",
      "For Docker, use host.docker.internal (from container to host) or service names (container to container)"
    ],
    faqs: [
      {q: "What is the difference between ETIMEDOUT and ECONNREFUSED?", a: "ECONNREFUSED means the host is reachable but no process is listening on the port - the OS sent RST. ETIMEDOUT means no reply at all - firewall dropped the packet, host is unreachable, or the network is down."},
      {q: "Why does fetch hang for 2 minutes before ETIMEDOUT?", a: "Node's default fetch has no timeout - it waits for the OS TCP timeout (~130s on Linux). Set AbortSignal.timeout(5000) or an AbortController with a timer to fail fast."},
      {q: "How do I test if a port is reachable?", a: "nc -zv host port (Linux/macOS) or Test-NetConnection host -Port port (Windows PowerShell). If it times out, a firewall is likely dropping the packet. If it refuses, the host is up but no listener."},
      {q: "Can ETIMEDOUT happen from a DNS issue?", a: "Not directly - DNS failures give ENOTFOUND. But DNS resolving to a different IP (load balancer, geo-DNS) can lead to a host that is unreachable -> ETIMEDOUT on that IP. Check with dns.lookup to see what IP Node resolved."},
      {q: "How do I fix ETIMEDOUT in AWS/GCP?", a: "Usually a security group or VPC firewall blocking the port. Check: security group inbound rules (allow the client IP range), NACL rules, and whether the target is in a private subnet reachable from the client. Also verify the route table."}
    ],
    related: ['econnrefused-connect-error', 'eaddrinuse-address-already-in-use'],
    deepDive: [
      {
        heading: 'ETIMEDOUT vs ECONNREFUSED vs ECONNRESET',
        blocks: [
          `ECONNREFUSED: host is up, port is closed -> OS sends RST immediately. ETIMEDOUT: no reply at all -> firewall DROP, host unreachable, or route missing. ECONNRESET: connection was established, then dropped mid-stream -> server crash, idle timeout, or RST from middlebox.`,
          `The three look similar in code but have different fixes. ECONNREFUSED -> start the service or fix the port. ETIMEDOUT -> check firewall/routing. ECONNRESET -> check server logs for crashes or idle timeouts.`
        ]
      },
      {
        heading: 'Setting timeouts: fetch, axios, database',
        blocks: [
          `fetch: no default timeout. Use \`AbortSignal.timeout(5000)\` (Node 17.3+) or an \`AbortController\` with a setTimeout. axios: \`timeout: 5000\` in config. pg/mysql2: \`connectionTimeoutMillis\` option. Mongo: \`serverSelectionTimeoutMS\`.`,
          `Always set a timeout shorter than your service's SLA. A 5-second timeout means a hung request fails at 5s instead of 130s - the user sees an error faster, the server does not pile up hanging connections.`
        ]
      },
      {
        heading: 'Docker: host.docker.internal and service names',
        blocks: [
          `From a container, \`localhost\` is the container itself. To reach the host machine: \`host.docker.internal\` (Docker Desktop, macOS/Windows) or the host's IP from \`ip route | grep default\` (Linux). To reach another container: the service name from docker-compose.yml.`,
          `If you use \`localhost:5000\` inside a container and the host listens on 5000, you get ECONNREFUSED (the container has no listener on 5000) - not ETIMEDOUT. But if the container's DNS resolves \`localhost\` to something else or the route is broken, you can see ETIMEDOUT instead.`
        ]
      },
      {
        heading: 'Retry with exponential backoff: transient timeouts',
        blocks: [
          `Transient network blips cause ETIMEDOUT that a retry fixes. Retry with exponential backoff: 1s, 2s, 4s, 8s (up to 3-5 attempts). Add jitter to spread retries.`,
          `But do not retry forever - a persistent ETIMEDOUT means a firewall or routing issue that will not fix itself. After 3-5 retries, propagate the error. In an API, return 503. In a worker, log and alert.`
        ]
      }
    ],
    searchKeywords: ["etimedout", "node etimedout", "connect etimedout", "nodejs etimedout", "fetch etimedout timeout"]
  },
  {
    slug: 'emfile-too-many-open-files',
    title: "Fix Node.js: EMFILE too many open files",
    exactMessage: "Error: EMFILE: too many open files, open '/path/to/file'",
    metaTitle: "Fix Node.js EMFILE: Too Many Open Files",
    metaDescription: "Fix Node.js EMFILE too many open files. Raise ulimit, close file descriptors, fix concurrent connections, and use connection pooling with real commands.",
    shortAnswer: "Node.js EMFILE means the process reached its open file descriptor limit - too many files, sockets, or connections open at once. Fix by raising ulimit -n (temporary), closing file descriptors after use (fs.createReadStream with .close(), not forgetting close), using connection pools for databases and HTTP agents, and fixing concurrent fetch/request loops.",
    cause: "The OS limits how many file descriptors (open files, sockets, pipes) each process can have - ulimit -n, default 1024 on macOS and many Linux systems. Node uses one fd per open file, per active HTTP connection, per DB connection. If code opens thousands of files or makes hundreds of concurrent HTTP requests without closing, EMFILE fires. Common causes: fs.readFile in a loop without awaiting, fs.createReadStream without close on error, HTTP requests without keep-alive pooling, database connection pools with high max, or file watchers (fs.watch) left open.",
    badCode: `// Wrong 1: reading many files without closing
const files = fs.readdirSync('./data');
for (const file of files) {
  fs.open('./data/' + file, 'r', (err, fd) => {
    if (err) throw err;
    // forgot: fs.close(fd, () => {}) after reading
  });
}
// after 1024 files -> EMFILE

// Wrong 2: concurrent requests without pool/limit
const urls = Array.from({ length: 5000 }, (_, i) => 'https://api/' + i);
await Promise.all(urls.map(u => fetch(u)));
// 5000 concurrent connections -> EMFILE

// Wrong 3: fs.createReadStream without close on error
fs.createReadStream('./big.log')
  .on('error', () => {})
// without destroy() on error -> fd leaks

// Wrong 4: db pool too large
const pool = new Pool({ max: 1000 });  // 1000 DB connections
// plus HTTP and files -> quickly hits ulimit

// Wrong 5: fs.watch in a long-running process
fs.watch('./config', () => {});
// each watcher consumes an fd - many watchers -> EMFILE`,
    goodCode: `// Fix 1: raise the fd limit (temporary)
// Linux/macOS: ulimit -n 65536 (in the shell before starting node)
// Windows: not needed - the limit is much higher
// In a systemd service: LimitNOFILE=65536 in the unit file

// Fix 2: close fds properly
const files = fs.readdirSync('./data');
for (const file of files) {
  const fd = await fs.promises.open('./data/' + file, 'r');
  try {
    // read from fd
    const buf = Buffer.alloc(1024);
    await fd.read(buf, 0, 1024, 0);
  } finally {
    await fd.close();  // always close
  }
}

// Fix 3: use streams with auto-close
await pipeline(
  fs.createReadStream('./big.log'),
  fs.createWriteStream('./out.log')
);
// pipeline closes both streams on success or error

// Fix 4: limit concurrency
async function fetchAll(urls, concurrency = 10) {
  const results = [];
  for (let i = 0; i < urls.length; i += concurrency) {
    const batch = urls.slice(i, i + concurrency);
    results.push(...await Promise.all(batch.map(u => fetch(u))));
  }
  return results;
}

// Fix 5: use a bounded connection pool
const pool = new Pool({ max: 10 });  // 10 DB connections
// per-request: const c = await pool.connect(); try { ... } finally { c.release(); }

// Fix 6: HTTP agent with keep-alive and limits
const https = require('https');
const agent = new https.Agent({ keepAlive: true, maxSockets: 50 });
fetch(url, { agent });  // reuse sockets, cap concurrency`,
    steps: [
      "Read the error - it shows which file operation hit EMFILE",
      "Check the current limit: ulimit -n (Linux/macOS). Default is often 1024",
      "Raise the limit: ulimit -n 65536 in the shell (temporary), or systemd unit LimitNOFILE=65536",
      "In code: verify every fs.open has a matching fs.close (use try/finally)",
      "For fs.createReadStream - use pipeline() which auto-closes on success and error",
      "Limit concurrent operations: use a concurrency cap on fetch, or a DB pool with small max"
    ],
    faqs: [
      {q: "What is ulimit -n?", a: "The per-process limit on open file descriptors. Default is often 1024 on macOS and some Linux distros. Check with ulimit -n. Raise with ulimit -n 65536 (temporary) or set LimitNOFILE in systemd / launchd."},
      {q: "Why does EMFILE happen after a while, not at start?", a: "File descriptors leak over time. A file opened without close, a socket not destroyed, or a watcher never unsubscribed accumulates. After hundreds/thousands of requests, the fd count reaches the limit and EMFILE fires."},
      {q: "Does raising ulimit fix it permanently?", a: "No - it delays the failure. If there is a leak, you will hit the new limit eventually. Fix the leak (close files/sockets) or cap concurrency. Raising the limit is fine as a stopgap but not the fix."},
      {q: "How do I close a file descriptor in Node?", a: "fs.open returns an fd. Use fs.close(fd) or fs.promises.open(...).then(fd => ... finally fd.close()). For fs.createReadStream, call stream.destroy() on error - or use pipeline() which handles it."},
      {q: "Why does Promise.all with fetch cause EMFILE?", a: "Promise.all fires every promise immediately - 1000 fetches means 1000 concurrent TCP sockets, each consuming an fd. Use concurrency limiting (batch size 10) or a shared HTTP agent with maxSockets."}
    ],
    related: ['eacces-permission-denied', 'javascript-heap-out-of-memory'],
    deepDive: [
      {
        heading: 'ulimit -n: check and raise',
        blocks: [
          `\`ulimit -n\` prints the current soft limit. \`ulimit -Hn\` prints the hard limit. Set soft: \`ulimit -n 65536\` (must be <= hard). On Linux, hard limit is set by the system - \`/etc/security/limits.conf\` controls it for login sessions.`,
          `For a systemd service: add \`LimitNOFILE=65536\` under [Service] in the unit file, then \`systemctl daemon-reload && systemctl restart myservice\`. In Docker: \`--ulimit nofile=65536:65536\`.`
        ]
      },
      {
        heading: 'Finding the fd leak: lsof -p',
        blocks: [
          `\`lsof -p <node-pid>\` lists every open file descriptor of the Node process. Count: \`lsof -p <pid> | wc -l\`. If it grows over time, there is a leak.`,
          `Look at the TYPE column - REG (regular files), CHR (devices), IPv4/IPv6 (sockets). Many REG entries -> files opened without close. Many socket entries -> HTTP connections not pooled or agent not reused.`
        ]
      },
      {
        heading: 'Streams and pipeline: auto-close on error',
        blocks: [
          `\`stream.pipeline(src, dst, cb)\` wires error and close events - on either success or failure, both streams are destroyed (fds released). Bare \`.pipe()\` does not destroy on error - the source stream leaks.`,
          `Use \`await pipeline(fs.createReadStream(src), fs.createWriteStream(dst))\` with promisify. If you need custom error handling, wrap in try/catch - pipeline still destroys the streams.`
        ]
      },
      {
        heading: 'Concurrency limits: batching and agents',
        blocks: [
          `Do not fire 5000 fetches at once. Batch: 10 at a time, or use a library like \`p-limit\`, \`bottleneck\`, or \`got\` with \`concurrency\`. Each batch completes before the next - fds are reused.`,
          `HTTP agents: \`new https.Agent({ keepAlive: true, maxSockets: 50 })\` - reuses sockets for multiple requests, caps at 50 concurrent sockets. Same for \`http.Agent\`. For fetch: pass \`{ agent }\` in options.`
        ]
      }
    ],
    searchKeywords: ["emfile too many open files", "node emfile", "nodejs too many open files", "ulimit node", "emfile nodejs fix"]
  },
  {
    slug: 'err-invalid-arg-type',
    title: "Fix Node.js: ERR_INVALID_ARG_TYPE",
    exactMessage: "TypeError [ERR_INVALID_ARG_TYPE]: The \"path\" argument must be of type string or an instance of Buffer or URL. Received undefined",
    metaTitle: "Fix Node.js ERR_INVALID_ARG_TYPE (Wrong Argument)",
    metaDescription: "Fix Node.js ERR_INVALID_ARG_TYPE. The first argument to a Node API has the wrong type. Read the message, check the caller, and pass the correct type with real fixes.",
    shortAnswer: "Node.js ERR_INVALID_ARG_TYPE means a built-in API received an argument of the wrong type - e.g. fs.readFile(undefined), path.join(null), or crypto.createHash(123). The error message names the argument ('path', 'data', 'hash') and the allowed types. Fix by tracing the caller - the value is usually undefined/null when it should be a string or Buffer, or a number when it should be a string.",
    cause: "Node's built-in modules validate their arguments at runtime. If the type does not match the expected type (string, Buffer, number, object), Node throws ERR_INVALID_ARG_TYPE. Common patterns: fs.readFile with a variable that is undefined (forgotten parameter, destructured with wrong name), path.join with null (JSON.parse of missing key), crypto.createHash with a number (passed id instead of 'sha256'), or Buffer.from with undefined. The error message names both the argument name and the accepted types - read it first, then trace the value at the call site.",
    badCode: `// Wrong 1: undefined path
const file = config.path;  // config.path is undefined
fs.readFile(file, 'utf-8', cb);
// ERR_INVALID_ARG_TYPE: The "path" argument must be of type string...
// Received undefined

// Wrong 2: null passed to path.join
const id = JSON.parse(data).id;  // id is null if missing
const p = path.join('/uploads', id);
// ERR_INVALID_ARG_TYPE: The "path" argument must be of type string
// Received null

// Wrong 3: number where string expected
crypto.createHash(256);  // should be 'sha256'
// ERR_INVALID_ARG_TYPE: The "algorithm" argument must be of type string
// Received type number (256)

// Wrong 4: undefined data to Buffer.from
const payload = JSON.parse(body).payload;  // payload is undefined
Buffer.from(payload);
// ERR_INVALID_ARG_TYPE: The first argument must be of type string...
// Received undefined

// Wrong 5: number as timeout option
setTimeout(fn, '1000');  // '1000' is string - works but wrong
// ERR_INVALID_ARG_TYPE: The "delay" argument must be of type number
// Received type string ('1000')

// Wrong 6: wrong destructure name
const { path: filePath } = req.body;  // typo - req.body has 'file', not 'path'
fs.readFile(filePath);  // filePath is undefined -> error`,
    goodCode: `// Fix 1: check the variable before passing
const file = config.path;
if (typeof file !== 'string') throw new Error('config.path must be a string');
fs.readFile(file, 'utf-8', cb);

// Fix 2: default for null
const id = JSON.parse(data).id ?? 'default-id';
const p = path.join('/uploads', id);

// Fix 3: pass the correct type
crypto.createHash('sha256');  // string algorithm

// Fix 4: fallback before Buffer.from
const payload = JSON.parse(body).payload ?? '';
Buffer.from(payload);  // empty buffer if missing

// Fix 5: numeric timeout
setTimeout(fn, Number('1000'));  // 1000 (number)

// Fix 6: verify destructure names against the actual object
console.log(req.body);  // see what keys exist
const { file: filePath } = req.body;  // correct name
fs.readFile(filePath, cb);

// Fix 7: defensive wrapper
function ensureString(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(\`\${name} must be a string, got \${typeof value}\`);
  }
  return value;
}
fs.readFile(ensureString(config.path, 'config.path'), cb);`,
    steps: [
      "Read the error - it names the argument ('path', 'data', 'algorithm') and the allowed types",
      "Find the API call in your code - the error stack points to the line",
      "Log the value at that line: console.log(typeof arg, arg) - confirm what type you are passing",
      "Trace where the value came from - usually undefined/null when a property is missing",
      "Fix at the source: default value (?? ''), null check, or correct destructure name",
      "If the value can legitimately be missing, provide a sensible default before the API call"
    ],
    faqs: [
      {q: "What does ERR_INVALID_ARG_TYPE mean in plain English?", a: "You passed the wrong type of value to a Node.js built-in function. For example, fs.readFile needs a string path but you gave it undefined. The error message names the argument and the allowed types - read it."},
      {q: "Why is my variable undefined?", a: "Common causes: a property name typo (req.body.path when the field is req.body.file), a JSON key missing (JSON.parse returns undefined for missing), a destructure with wrong name, an async function that returned undefined before use. Log the source object to see its actual keys."},
      {q: "Can I just wrap every argument in String()?", a: "No. String(undefined) becomes 'undefined' - a valid string that likely fails elsewhere. The fix is to find why the value is undefined and fix the source. Defensive defaults (??) are fine for known-missing cases."},
      {q: "The error mentions 'path' but I passed a variable - what now?", a: "The variable's value is not a string. Log it: console.log(typeof myVar, myVar). If it is undefined, trace back to where it was assigned. If it is an object (e.g. an Express request object), you probably forgot to extract the property."},
      {q: "Why does Buffer.from(undefined) throw but Buffer.from('') works?", a: "Buffer.from('') is a valid empty Buffer (string is an accepted type). Buffer.from(undefined) fails - undefined is not string, Buffer, ArrayBuffer, or Array. Use ?? '' to default to empty string."}
    ],
    related: ['cannot-use-import-statement-outside-module', 'unhandled-promise-rejection'],
    deepDive: [
      {
        heading: 'Reading the ERR_INVALID_ARG_TYPE message',
        blocks: [
          `The message has two important parts: the argument name in quotes (e.g. "path", "data", "algorithm") and the accepted types ("string or an instance of Buffer or URL"). The "Received" part says what you actually passed (undefined, null, number, object).`,
          `In the stack trace, find the first frame in your code (not in node:internal/). That line is where the wrong value was passed. The frame above it shows the calling function - trace the value back.`
        ]
      },
      {
        heading: 'The usual suspects: undefined from destructuring',
        blocks: [
          `\`const { path } = req.body;\` - if the request body has no "path" field, \`path\` is undefined. Then fs.readFile(path) throws ERR_INVALID_ARG_TYPE. Log the object first: \`console.log(Object.keys(req.body))\` to see the actual keys.`,
          `Same for destructuring from JSON: \`const { id } = JSON.parse(str);\` - if the JSON has no "id", it is undefined. Add a guard: \`if (!id) return res.status(400).send('id required')\`.`
        ]
      },
      {
        heading: "Type coercion: why Number('1000') works",
        blocks: [
          `Some Node APIs accept strings and coerce them. setTimeout(\"1000\") works because the delay accepts number and string. But crypto.createHash(\"256\") fails because it expects a string, not a number - even though both are "256".`,
          `The error message is the source of truth. Read the "must be of type" part. If it says string, do not pass a number. If it says number, use Number(x) or parseInt(x, 10) - never pass a string.`
        ]
      },
      {
        heading: 'Defensive wrappers: catching early',
        blocks: [
          `Write small validators for critical paths: \`function ensureString(v, name) { if (typeof v !== 'string') throw new TypeError(name + ' must be string, got ' + typeof v); return v; }\`. Use them before passing to Node APIs.`,
          `For Express routes, validate the body/params at the top. Joi, zod, or express-validator make this declarative: define the schema once, validate once. Wrong types never reach the Node API.`
        ]
      }
    ],
    searchKeywords: ["err_invalid_arg_type", "node invalid arg type", "the path argument must be of type string", "typeerror invalid arg", "nodejs argument type error"]
  },
  {
    slug: 'err-stream-write-after-end',
    title: "Fix Node.js: ERR_STREAM_WRITE_AFTER_END",
    exactMessage: "Error [ERR_STREAM_WRITE_AFTER_END]: write after end",
    metaTitle: "Fix Node.js ERR_STREAM_WRITE_AFTER_END Error",
    metaDescription: "Fix Node.js ERR_STREAM_WRITE_AFTER_END. Stop writing to a stream after .end(). Check your order, wait for finish event, and use pipeline with real code fixes.",
    shortAnswer: "Node.js ERR_STREAM_WRITE_AFTER_END means you called .write() on a stream after calling .end() on it. Once end() is called, the stream closes - no more writes. Fix by writing all data before end(), checking stream.writableEnded before writing, or using pipeline() which manages the end/close order. Common in Express responses: calling res.send after res.end.",
    cause: "A writable stream goes through states: writable -> ending -> finished. .end() signals that no more data will be written. Any .write() after that throws ERR_STREAM_WRITE_AFTER_END. Common in Node: HTTP responses (res.end() then res.send() - Express), file streams (write after end in a race), pipes (source ended then piping again), or manual stream code where end() is called too early. In Express, res.json() and res.send() both end the response - calling res.send twice gives this error (or ERR_HTTP_HEADERS_SENT depending on the sequence).",
    badCode: `// Wrong 1: write after end on fs WriteStream
const out = fs.createWriteStream('file.txt');
out.write('line1\\n');
out.end();
out.write('line2\\n');
// Error [ERR_STREAM_WRITE_AFTER_END]: write after end

// Wrong 2: Express - res.send after res.end
app.get('/api', (req, res) => {
  res.end('done');
  res.send('more');  // res.send tries to write - stream already ended
  // Error [ERR_STREAM_WRITE_AFTER_END]
});

// Wrong 3: pipe ended stream again
const src = fs.createReadStream('a.txt');
const dst = fs.createWriteStream('b.txt');
src.pipe(dst);
// later...
src.pipe(dst);  // src already ended
// ERR_STREAM_WRITE_AFTER_END on dst

// Wrong 4: async writes after end
const out = fs.createWriteStream('file.txt');
setTimeout(() => out.write('late'), 1000);
out.end();
// write after end - the timer fired after end()

// Wrong 5: race in stream code
stream.write('a');
stream.end();
stream.write('b');  // still in event loop - too late

// Wrong 6: calling .end() twice on Node HTTP response
res.end('data');
res.end();  // or res.end('more') - second end after first
// ERR_STREAM_WRITE_AFTER_END`,
    goodCode: `// Fix 1: write all data, then end
const out = fs.createWriteStream('file.txt');
out.write('line1\\n');
out.write('line2\\n');
out.end();

// Fix 2: wait for end to finish before next use
out.end(() => {
  console.log('file written');
  // next stream operation - open a new stream
});

// Fix 3: check stream.writableEnded before write
if (!out.writableEnded) {
  out.write('more data');
}

// Fix 4: Express - send once, do not call both end and send
app.get('/api', (req, res) => {
  return res.send('done');  // res.send ends the response
});
// if you must use res.end, do not call res.send after
// return res.end('done');

// Fix 5: stream.pipeline handles ordering
const { pipeline } = require('stream/promises');
await pipeline(
  fs.createReadStream('a.txt'),
  fs.createWriteStream('b.txt')
);
// pipeline ends dst automatically after src ends

// Fix 6: guard async writes
async function safeWrite(stream, data) {
  if (stream.writableEnded || stream.destroyed) return;
  if (!stream.write(data)) {
    await new Promise(r => stream.once('drain', r));
  }
}
// call before any post-end write

// Fix 7: ensure end() is the last call in the sequence
out.write('a');
out.write('b');
out.end('last');  // end can take final data
// do not call write() after this line`,
    steps: [
      "Read the error - it names the stream and the write() call that failed",
      "Find all .write() calls on that stream and check their order relative to .end()",
      "Move .end() to after the last .write() - end signals 'no more data'",
      "For async writes (setTimeout, Promises), ensure .end() is called after the last write completes",
      "For Express, use res.send() OR res.end(), not both - res.send ends the response",
      "For streams in a pipeline, use stream.pipeline() which closes in the correct order"
    ],
    faqs: [
      {q: "What does ERR_STREAM_WRITE_AFTER_END mean?", a: "You called .write() on a stream after calling .end(). Once a stream ends, it cannot accept more writes. Fix the order - write everything first, then call .end() once."},
      {q: "Does .end() close the stream immediately?", a: "No - .end() signals no more data. The stream flushes buffered data and emits 'finish' when done. During the flush, more .write() calls throw ERR_STREAM_WRITE_AFTER_END because the stream is ending."},
      {q: "Why do I get this in Express?", a: "res.send() and res.end() both end the response. Calling res.send() twice, or res.send() after res.end(), gives ERR_STREAM_WRITE_AFTER_END or ERR_HTTP_HEADERS_SENT. Send once - return after the send."},
      {q: "How do I write more after .end()?", a: "You do not - once a stream ends, it is done. Create a new stream if you need more writes. For HTTP responses, the response is finished - you must send the complete body before .end()."},
      {q: "Can I reopen a stream after end?", a: "No. A closed stream cannot be reopened. For files, create a new WriteStream with { flags: 'a' } (append mode). For HTTP responses, the response is single-shot - design the endpoint to send the complete body."}
    ],
    related: ['err-http-headers-sent', 'unhandled-promise-rejection'],
    deepDive: [
      {
        heading: 'Stream state: writable -> ending -> finished',
        blocks: [
          `A writable stream starts in writable state. \`.end()\` moves it to ending - buffered data flushes, then the 'finish' event fires. After that, the stream is finished - no more writes. \`.write()\` during ending throws ERR_STREAM_WRITE_AFTER_END.`,
          `Check stream state: \`stream.writable\` (true until end), \`stream.writableEnded\` (true after end called), \`stream.writableFinished\` (true after all data flushed). These properties tell you if a write is safe.`
        ]
      },
      {
        heading: 'Express: res.send vs res.end vs res.json',
        blocks: [
          `All three end the response. \`res.send()\` sets Content-Type and Content-Length, calls \`res.end()\` internally. \`res.end()\` sends the body and ends - do not call \`res.send()\` after it. \`res.json()\` is \`res.send(JSON.stringify(data))\`.`,
          `The rule: call exactly one of these per request, and return immediately after. \`return res.json({ ok: true });\` - the return stops the function, no further response calls.`
        ]
      },
      {
        heading: 'pipeline: automatic close on end',
        blocks: [
          `\`stream.pipeline(src, transform, dst)\` wires all streams - when src ends, dst ends automatically. Error in any stream destroys all. This is the recommended way for multi-stream flows.`,
          `Unlike \`.pipe()\`, \`pipeline()\` handles errors and closes everything. Use \`stream/promises\` (await pipeline(...)) for async/await style. For file-to-file copy: \`await pipeline(fs.createReadStream(src), fs.createWriteStream(dst))\`.`
        ]
      },
      {
        heading: 'Async writes: guard against post-end',
        blocks: [
          `If you write from setTimeout, an event handler, or a promise .then, the stream may have ended before the callback fires. Check \`stream.writableEnded\` at the top of the callback - return early if true.`,
          `Better: design so the end is the last operation. Use \`await\` for writes that can be awaited (write returns false when buffer is full - handle 'drain'), then call end after all complete. Avoid fire-and-forget writes near end().`
        ]
      }
    ],
    searchKeywords: ["err_stream_write_after_end", "write after end node", "node stream write after end", "nodejs write after end", "stream write after end fix"]
  },
  {
    slug: 'err-tls-cert-altname-invalid',
    title: "Fix Node.js: ERR_TLS_CERT_ALTNAME_INVALID (SSL hostname mismatch)",
    exactMessage: "Error: Hostname/IP does not match certificate's altnames: Host: api.example.com. is not cert's CN: api.internal",
    metaTitle: "Fix Node.js ERR_TLS_CERT_ALTNAME_INVALID (SSL Mismatch)",
    metaDescription: "Fix Node.js ERR_TLS_CERT_ALTNAME_INVALID. Certificate hostname does not match the requested host. Check SAN, NODE_EXTRA_CA_CERTS and proxies with real commands.",
    shortAnswer: "Node.js ERR_TLS_CERT_ALTNAME_INVALID means the TLS certificate presented by the server does not include the hostname you connected to - the CN or SAN does not match. Causes: self-signed cert missing SAN, wrong URL, corporate proxy doing TLS interception, or a CDN serving the wrong cert. Fix by adding the hostname to the cert's SAN, pointing to the right host, or trusting the internal CA via NODE_EXTRA_CA_CERTS. Never set NODE_TLS_REJECT_UNAUTHORIZED=0 in production.",
    cause: "During TLS handshake, Node validates that the certificate's Subject Alternative Names (SAN) list or CN field contains the hostname from the request URL. If it does not, Node aborts the handshake with ERR_TLS_CERT_ALTNAME_INVALID before any HTTP request is sent. Modern browsers and Node require SAN - CN alone is deprecated. Common triggers: dev server with self-signed cert that only has CN=localhost but you connect via 127.0.0.1, corporate proxy replacing the cert with its own (only its CA is trusted), a CDN or load balancer misconfigured for the domain, or an API URL pointing at an internal hostname.",
    badCode: `// Wrong 1: self-signed cert has CN=localhost but you connect to 127.0.0.1
fetch('https://127.0.0.1:8443/api');
// Error: Hostname/IP does not match certificate's altnames:
//   Host: 127.0.0.1. is not cert's CN: localhost

// Wrong 2: cert has no SAN field (old cert)
// openssl x509 -in cert.pem -text | grep -A1 'Subject:'
// shows CN=example.com but no X509v3 Subject Alternative Name
// -> modern Node rejects it

// Wrong 3: corporate proxy replaces cert
fetch('https://api.stripe.com/v1/charges');
// Proxy presents cert for 'corp-proxy.local' instead of stripe.com
// -> ERR_TLS_CERT_ALTNAME_INVALID

// Wrong 4: URL has a subdomain not in the SAN
fetch('https://staging.api.example.com/data');
// cert SAN has only api.example.com and *.example.com (one level)
// -> staging.api is two levels deep, no match

// Wrong 5: "fix" by disabling verification (DANGEROUS)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
// Do not do this in production - defeats TLS entirely`,
    goodCode: `// Fix 1: add the hostname to the cert's SAN (proper fix)
// When generating self-signed cert with openssl:
// openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem \\
//   -days 365 -subj "/CN=localhost" \\
//   -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
// Both localhost and 127.0.0.1 are now in SAN

// Fix 2: point at the hostname the cert is issued for
fetch('https://localhost:8443/api');  // cert has CN=localhost

// Fix 3: trust the corporate CA
// NODE_EXTRA_CA_CERTS=/path/to/corp-ca.pem node app.js
// Node merges this with the built-in CA store

// Fix 4: wildcard cert - connect to the covered level
// cert SAN: *.example.com (one level)
// fetch('https://api.example.com/data');  // matches
// not: fetch('https://staging.api.example.com/data');  // two levels, no match

// Fix 5: debug the cert with openssl
// openssl s_client -connect api.example.com:443 -servername api.example.com </dev/null 2>/dev/null | openssl x509 -noout -text | grep -A1 'Subject Alternative Name'

// Fix 6: if you own the server, renew with SAN
// Let's Encrypt auto-includes SAN for the requested domain

// Fix 7: for internal APIs, add the internal CA to NODE_EXTRA_CA_CERTS
// process.env.NODE_EXTRA_CA_CERTS = '/etc/ssl/certs/internal-ca.pem'`,
    steps: [
      "Read the error - it names the requested Host and the cert's CN",
      "Run openssl s_client to inspect the actual certificate SAN list",
      "Compare the request hostname with the SAN entries - they must match exactly",
      "If using self-signed cert: regenerate with SAN including all needed hostnames",
      "If behind a corporate proxy: export the proxy CA and use NODE_EXTRA_CA_CERTS",
      "Never set NODE_TLS_REJECT_UNAUTHORIZED=0 in production - it disables TLS verification entirely"
    ],
    faqs: [
      {q: "What is a SAN and why does it matter?", a: "Subject Alternative Name is a certificate extension that lists every hostname the cert is valid for. Modern TLS requires SAN - the old CN field alone is deprecated. Node checks the requested hostname against the SAN list."},
      {q: "Is NODE_TLS_REJECT_UNAUTHORIZED=0 safe?", a: "No - it disables TLS certificate validation for the whole process. Any MITM (corporate proxy, attacker on public WiFi) can read your traffic. Never in production. Use NODE_EXTRA_CA_CERTS with the proper CA instead."},
      {q: "Why does it work in the browser but fail in Node?", a: "The browser uses the system CA store (which may include your corporate proxy CA). Node uses its own built-in CA store plus NODE_EXTRA_CA_CERTS. If Node does not trust the proxy CA, it rejects the cert."},
      {q: "How do I inspect a certificate from Node?", a: "Use tls.connect({ host, port, servername: host }) and read socket.getPeerCertificate(). Or from CLI: openssl s_client -connect host:443 -servername host. The output shows SAN, CN, and the issuer."},
      {q: "Does NODE_EXTRA_CA_CERTS replace the built-in CA store?", a: "No - it extends it. Node merges the file with its built-in store. Use it for internal CAs. For full replacement in rare cases, use --use-openssl-ca on older Node."}
    ],
    related: ['econnrefused-connect-error', 'etimedout-connection-timeout'],
    deepDive: [
      {
        heading: 'Reading the TLS mismatch message',
        blocks: [
          `The error names two things: the Host you connected to and the cert's CN. Host: api.example.com, cert CN: api.internal - they differ. The SAN list is what actually matters - CN is legacy. Node checks every entry in the SAN list against the hostname.`,
          `If the SAN list contains DNS:*.example.com, that matches api.example.com (one level) but not a.b.example.com (two levels). Wildcards only match one label. This is a common trip-up with staging subdomains.`
        ]
      },
      {
        heading: 'Inspecting the cert: openssl s_client',
        blocks: [
          `\`openssl s_client -connect api.example.com:443 -servername api.example.com </dev/null 2>/dev/null | openssl x509 -noout -text | grep -A1 "Subject Alternative Name"\` prints the SAN list. Compare it with your request URL.`,
          `From Node: \`const tls = require("tls"); const s = tls.connect({ host: "api.example.com", port: 443, servername: "api.example.com" }, () => { console.log(s.getPeerCertificate().subjectaltname); s.end(); });\`. This shows the exact SANs Node sees.`
        ]
      },
      {
        heading: 'Self-signed certs: regenerate with SAN',
        blocks: [
          `Old openssl commands only set CN=localhost. Modern Node rejects that - SAN is required. Regenerate: \`openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 365 -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"\`.`,
          `The -addext flag (openssl 1.1.1+) adds the SAN extension directly. For mkcert-based dev certs, mkcert already adds SAN for the specified hosts. For Let's Encrypt, SAN is automatic for the requested domain.`
        ]
      },
      {
        heading: 'Corporate proxies: trust their CA',
        blocks: [
          `Corporate proxies do TLS interception - they present their own cert for every site. The browser trusts the proxy CA (installed in the system store), but Node does not. Result: ERR_TLS_CERT_ALTNAME_INVALID on every HTTPS call.`,
          `Fix: export the proxy's root CA cert (ask IT or find it in the browser store), then run Node with \`NODE_EXTRA_CA_CERTS=/path/to/corp-ca.pem node app.js\`. Node merges this with its built-in CA store. The proxy's cert now validates.`
        ]
      }
    ],
    searchKeywords: ["err_tls_cert_altname_invalid", "tls cert altname invalid", "node ssl hostname mismatch", "hostname ip does not match certificate", "node extra ca certs"]
  },
  {
    slug: 'enospc-no-space-left-on-device',
    title: "Fix Node.js: ENOSPC no space left on device",
    exactMessage: "Error: ENOSPC: no space left on device, write",
    metaTitle: "Fix Node.js ENOSPC: No Space Left on Device",
    metaDescription: "Fix Node.js ENOSPC no space left on device. Check df -h and df -i, find large files with du, clean logs and Docker images with real commands.",
    shortAnswer: "Node.js ENOSPC means the disk or the inode table is full - the OS cannot write the data. Check disk space with df -h and inode usage with df -i (they are different limits). Find what is filling the disk with du -sh, clean old logs and Docker images, and add log rotation. In containers, the problem may be the host's /var/lib/docker.",
    cause: "ENOSPC is an OS-level error meaning there is no space to complete the write - either disk blocks or inodes are exhausted. Node writes a file, a log line, a cache entry, or a temp file, and the filesystem refuses. Common causes: /var/log filled by unrotated application logs, node_modules bloated with duplicate packages, Docker overlay2 directory on the host growing from images and containers, millions of small files exhausting inodes (df -i shows 100% while df -h shows free space), or a container's writable layer hitting a size limit. The error is different from EACCES (permission) and EMFILE (too many open files).",
    badCode: `// Wrong 1: logs unrotated, disk full
// /var/log/myapp.log has grown to 50GB
// app writes one more line:
fs.appendFileSync('/var/log/myapp.log', line + '\\n');
// Error: ENOSPC: no space left on device, write

// Wrong 2: node_modules bloat (many duplicate packages)
// npm install without dedupe, years of upgrades
// du -sh node_modules -> 8GB
// later writes fail because disk has 0 bytes free

// Wrong 3: inodes exhausted (millions of small files)
// df -h shows 40% used (blocks fine)
// df -i shows 100% (inodes full)
// cache directory has 5 million small files
fs.writeFile('/cache/' + name, data);
// Error: ENOSPC

// Wrong 4: Docker container layer full
// container's /tmp or /app grew to the layer size limit
// app writes a temp file:
fs.writeFileSync('/tmp/output.pdf', buf);
// Error: ENOSPC (from container's overlay2 quota)

// Wrong 5: host /var/lib/docker full
// docker image pull fails with ENOSPC
// docker build writes to host filesystem, not the container
// Error: ENOSPC: no space left on device, mkdir`,
    goodCode: `// Fix 1: check disk space and inode usage
// $ df -h              // disk blocks
// $ df -i              // inode usage
// Both must have free capacity - a filesystem can be full on one while the other is free

// Fix 2: find what is using space
// $ du -sh /* 2>/dev/null | sort -h | tail -10
// $ du -sh /var/log/* /var/lib/docker/* 2>/dev/null | sort -h | tail

// Fix 3: clean logs (before adding rotation)
// $ sudo truncate -s 0 /var/log/myapp.log
// then add logrotate:
// /etc/logrotate.d/myapp:
// /var/log/myapp.log {
//   daily
//   rotate 7
//   compress
//   missingok
//   notifempty
// }

// Fix 4: prune Docker
// $ docker system prune -a --volumes
// removes stopped containers, unused images, unused volumes
// frees GBs if you have old images

// Fix 5: clean node_modules and caches
// $ rm -rf node_modules package-lock.json
// $ npm cache clean --force
// $ npm install
// npm installs are now smaller - duplicate packages removed

// Fix 6: inodes - find directories with millions of files
// $ find /path/to/cache -type f | wc -l
// $ ls -U /path/to/cache | head   // shows first entries
// $ rm -rf /path/to/cache/*       // clear the cache
// then add a scheduled cleanup job

// Fix 7: for Docker, check the host
// $ docker system df              // shows images, containers, volumes usage
// $ du -sh /var/lib/docker/*      // host-side breakdown
// prune or move Docker's data-root to a larger disk`,
    steps: [
      "Run df -h and df -i - check both disk blocks AND inodes (they are independent limits)",
      "Find the top space consumers: du -sh /* 2>/dev/null | sort -h | tail -10",
      "For /var/log issues: truncate the log file and add logrotate",
      "For Docker: docker system prune -a --volumes, then check /var/lib/docker on the host",
      "For inode exhaustion: find the directory with millions of files and clear it",
      "For node_modules: rm -rf node_modules && npm install - the fresh install is smaller"
    ],
    faqs: [
      {q: "What is the difference between disk space and inodes?", a: "Disk space is blocks (bytes). Inodes are the file metadata table - each file uses one inode. A filesystem can have free blocks but no free inodes (millions of tiny files). df -h shows blocks, df -i shows inodes. Both must be free for writes."},
      {q: "Why did df -h show free space but ENOSPC still happened?", a: "Inodes are exhausted, or you are writing to a different filesystem. df -i shows inode usage. Check the path you are writing to - /tmp may be a separate tmpfs with its own limits."},
      {q: "How do I clear a Docker-related ENOSPC?", a: "Run docker system prune -a --volumes on the host. Then check /var/lib/docker - that is where images and container layers live. If it is on the root filesystem, consider moving Docker's data-root to a larger disk in /etc/docker/daemon.json."},
      {q: "Why does a log file cause ENOSPC when the app runs fine?", a: "Unrotated logs grow forever. A 50GB log fills the disk. Fix: truncate the file (truncate -s 0) and add logrotate. Use a log library with built-in rotation (winston, pino) that keeps file sizes bounded."},
      {q: "How do I check inode usage?", a: "df -i. Look at IUse% - if it is 100%, the filesystem cannot create new files even with free blocks. Find the directory with too many files using find /path -type f | wc -l, then clear it."}
    ],
    related: ['emfile-too-many-open-files', 'eacces-permission-denied'],
    deepDive: [
      {
        heading: 'df -h vs df -i: two different limits',
        blocks: [
          `\`df -h\` shows disk blocks in human units (GB). \`df -i\` shows inode usage as a percentage. A filesystem with 5GB free but 100% inodes cannot create new files - it can only modify existing ones.`,
          `Both can trigger ENOSPC. If df -h shows plenty of free space but writes fail, check df -i. The fix for inode exhaustion is deleting many small files (cache directories, session stores, old emails).`
        ]
      },
      {
        heading: 'Finding the space hogs: du and sort',
        blocks: [
          `\`du -sh /* 2>/dev/null | sort -h | tail -10\` shows the top 10 directories by size. Drill down into the largest: \`du -sh /var/* | sort -h | tail\`. Continue until you find the culprit - usually /var/log, /var/lib/docker, or a node_modules.`,
          `For Docker: \`docker system df\` prints images, containers, volumes, and build cache separately. \`docker system prune -a --volumes\` removes unused ones (stopped containers, images not used by any container, dangling volumes).`
        ]
      },
      {
        heading: 'Log rotation: never let a log grow forever',
        blocks: [
          `Every long-running app writes logs. Without rotation, myapp.log grows to fill the disk. logrotate (Linux) rotates by size or date - /etc/logrotate.d/myapp with daily, rotate 7, compress.`,
          `In Node, use a log library with rotation: winston-daily-rotate-file, pino-roll, or roarr. Set max size and max files. Do not use \`fs.appendFileSync\` to a single file without a rotation strategy.`
        ]
      },
      {
        heading: 'Containers: the host filesystem is the limit',
        blocks: [
          `A container's writable layer lives on the host under /var/lib/docker/overlay2. When the host is full, the container sees ENOSPC even though df inside the container looks fine. Check the host, not just the container.`,
          `For short-lived scratch files, use tmpfs mounts (docker run --tmpfs /tmp) - limited to RAM and not written to disk. For app data, mount a named volume on a larger disk. For build caches, docker buildx prune.`
        ]
      }
    ],
    searchKeywords: ["enospc no space left on device", "node enospc", "enospc nodejs", "no space left on device node", "docker enospc"]
  },
  {
    slug: 'err-http-invalid-status-code',
    title: "Fix Node.js: ERR_HTTP_INVALID_STATUS_CODE",
    exactMessage: "RangeError [ERR_HTTP_INVALID_STATUS_CODE]: Invalid status code: 1000",
    metaTitle: "Fix Node.js ERR_HTTP_INVALID_STATUS_CODE",
    metaDescription: "Fix Node.js ERR_HTTP_INVALID_STATUS_CODE. Valid HTTP status codes are 100-599. Fix typos, undefined variables and type errors in res.status() with real code.",
    shortAnswer: "Node.js ERR_HTTP_INVALID_STATUS_CODE means you passed a value to res.status() or res.writeHead() that is not a valid HTTP status code. Valid codes are integers from 100 to 599. Common causes: a typo (res.status(2000)), a variable that is undefined (res.status(err.code) where err.code is undefined), or a string value. Fix by using the correct integer status code, or defaulting to 500 when the code is missing.",
    cause: "HTTP status codes are three-digit integers from 100 to 599, grouped by class (1xx informational, 2xx success, 3xx redirect, 4xx client error, 5xx server error). Node's http.ServerResponse validates the code and throws ERR_HTTP_INVALID_STATUS_CODE for anything outside that range or non-numeric. Common triggers: copying a code from a library that returns a non-HTTP code (gRPC codes 0-16, MongoDB codes, Stripe error codes), a variable that is undefined when an error has no .status property, a string like '200 OK' instead of 200, or a typo (res.status(4000) instead of 404).",
    badCode: `// Wrong 1: typo - 2000 instead of 200 or 404
res.status(2000).json({ ok: true });
// RangeError [ERR_HTTP_INVALID_STATUS_CODE]: Invalid status code: 2000

// Wrong 2: variable is undefined
app.get('/user/:id', async (req, res) => {
  try {
    const user = await db.user.findById(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(err.code).json({ error: err.message });
    // err.code is undefined for most errors
    // RangeError: Invalid status code: undefined
  }
});

// Wrong 3: string instead of number
res.status('200').json({ ok: true });
// RangeError: Invalid status code: 200 (string, not number)

// Wrong 4: gRPC code (not HTTP)
const grpcCode = 13;  // gRPC INTERNAL
res.status(grpcCode).json({ error: 'failed' });
// 13 is not a valid HTTP status code
// RangeError: Invalid status code: 13

// Wrong 5: Stripe error code
res.status(err.raw.code).json({ error: err.message });
// stripe's code is a string like 'card_declined' - not numeric
// RangeError: Invalid status code: card_declined

// Wrong 6: status code from a header or env (string)
const code = process.env.HTTP_STATUS || 500;
res.status(code);  // env var is '500' string - rejected`,
    goodCode: `// Fix 1: use the correct numeric code
res.status(200).json({ ok: true });
res.status(404).json({ error: 'not found' });
res.status(500).json({ error: 'server error' });

// Fix 2: default when the variable may be missing
app.get('/user/:id', async (req, res) => {
  try {
    const user = await db.user.findById(req.params.id);
    res.json(user);
  } catch (err) {
    const code = Number.isInteger(err.status) ? err.status : 500;
    res.status(code).json({ error: err.message });
  }
});

// Fix 3: convert string to integer
res.status(Number('200')).json({ ok: true });
// or parseInt: res.status(parseInt(String(code), 10))

// Fix 4: map non-HTTP codes to HTTP
function mapToHttpCode(code) {
  if (code === 13) return 500;  // gRPC INTERNAL
  if (code === 3) return 400;   // gRPC INVALID_ARGUMENT
  return 500;
}
res.status(mapToHttpCode(grpcCode)).json({ error: 'failed' });

// Fix 5: validate before sending
function safeStatus(res, code) {
  if (!Number.isInteger(code) || code < 100 || code > 599) {
    code = 500;
  }
  return res.status(code);
}
safeStatus(res, err.status).json({ error: err.message });

// Fix 6: env var to number
const code = parseInt(process.env.HTTP_STATUS || '500', 10);
res.status(code);  // 500 (integer)`,
    steps: [
      "Read the error - it names the invalid value (e.g. 1000, undefined, '200')",
      "Find the res.status() or res.writeHead() call with that value",
      "Verify the value is an integer between 100 and 599",
      "If the value comes from err.code or err.status - add a fallback (500) for undefined",
      "If the value is a string - convert with Number() or parseInt()",
      "If the code is from a non-HTTP protocol (gRPC, Stripe) - map it to an HTTP code"
    ],
    faqs: [
      {q: "What are valid HTTP status codes?", a: "Integers from 100 to 599. Groups: 1xx informational, 2xx success (200, 201, 204, 206), 3xx redirect (301, 302, 304, 307), 4xx client error (400, 401, 403, 404, 409, 422, 429), 5xx server error (500, 502, 503, 504)."},
      {q: "Why does res.status(undefined) fail?", a: "undefined is not an integer. Node validates the argument and throws ERR_HTTP_INVALID_STATUS_CODE. In error handlers, err.status is often undefined - always use a fallback: err.status || 500."},
      {q: "Can I use res.sendStatus(404)?", a: "Yes - res.sendStatus(code) sets the status and sends the default body text for that code. It is a shorthand for res.status(code).send(message). Still requires a valid code."},
      {q: "What is the difference between ERR_HTTP_INVALID_STATUS_CODE and ERR_HTTP_HEADERS_SENT?", a: "INVALID_STATUS_CODE is about the code value you passed to res.status() - wrong type or out of range. HEADERS_SENT is about calling res.send/res.json twice. Different causes and fixes."},
      {q: "How do I check the range before calling res.status?", a: "if (Number.isInteger(code) && code >= 100 && code <= 599) res.status(code). Otherwise use 500. Or use a small helper function that normalizes the code."}
    ],
    related: ['err-http-headers-sent', 'err-stream-write-after-end'],
    deepDive: [
      {
        heading: 'Valid status codes: the 100-599 range',
        blocks: [
          `HTTP status codes are three digits, first digit is the class: 1xx informational, 2xx success, 3xx redirect, 4xx client error, 5xx server error. The valid range is 100-599 inclusive. Anything outside (like 1000, 0, or 13) is rejected.`,
          `Non-HTTP codes from other protocols must be mapped: gRPC has 0-16 codes (0=OK, 13=INTERNAL), Stripe has string codes (card_declined, insufficient_funds), MongoDB has numeric codes (11000=duplicate). Map these to HTTP 4xx/5xx before setting the status.`
        ]
      },
      {
        heading: 'The err.status / err.code trap',
        blocks: [
          `In error handlers, developers write \`res.status(err.status).json(...)\`. But most errors have no .status property - only frameworks like Express or libraries like @hapi/boom add it. For a raw Error, err.status is undefined -> ERR_HTTP_INVALID_STATUS_CODE.`,
          `Fix: \`const code = Number.isInteger(err.status) ? err.status : 500;\`. This defaults to 500 for unknown errors and preserves the explicit status when set. Better yet, validate that the status is in the 4xx/5xx range - client errors vs server errors.`
        ]
      },
      {
        heading: 'Express: res.status() + res.json()',
        blocks: [
          `res.status(404).json({ error: 'not found' }) - res.status validates the code immediately, then res.json() writes the response. If the code is invalid, the RangeError fires on res.status() before any headers are sent.`,
          `res.sendStatus(404) is shorthand - it calls res.status(404) and sends 'Not Found' as body. res.status(404).send('Not Found') is equivalent. Same validation on the code.`
        ]
      },
      {
        heading: 'Debugging: log the value before res.status()',
        blocks: [
          `Add \`console.log('status code:', typeof code, code)\` before res.status(code). This reveals if it is 'undefined', 'string', or a number. Most bugs are undefined or string.`,
          `For env-var-sourced codes: \`parseInt(process.env.STATUS || '500', 10)\` converts the string to an integer. Env vars are always strings - direct res.status(env.STATUS) fails.`
        ]
      }
    ],
    searchKeywords: ["err_http_invalid_status_code", "invalid status code node", "nodejs invalid status code", "rangeerror invalid status code", "res status invalid code"]
  },
  {
    slug: 'econnreset-connection-reset',
    title: "Fix Node.js: ECONNRESET connection reset by peer",
    exactMessage: "Error: read ECONNRESET",
    metaTitle: "Fix Node.js ECONNRESET Connection Reset by Peer",
    metaDescription: "Fix Node.js ECONNRESET. The peer closed the connection abruptly. Match keep-alive timeouts, handle errors, and check load balancer idle timeout with real code.",
    shortAnswer: "Node.js ECONNRESET means the remote end closed the TCP connection abruptly - the connection was established, then reset. Common causes: an idle keep-alive connection was closed by the server or a load balancer, the server crashed mid-request, or a proxy timed out. Fix by matching client and server keep-alive timeouts, handling socket errors, and retrying idempotent requests. It is different from ECONNREFUSED (host up, port closed) and ETIMEDOUT (no reply at all).",
    cause: "ECONNRESET fires when the remote peer sends a TCP RST (reset) instead of a graceful FIN. The connection was alive but is now dead. Causes: the server closed an idle keep-alive connection while the client thought it was open (the classic Nginx/ALB timeout race), the server process crashed mid-response, a load balancer or proxy hit its idle_timeout, the peer sent data to a closed socket, or a firewall reset the connection. With HTTP keep-alive, if the client reuse window is longer than the server's, the client writes to a half-closed socket and gets ECONNRESET.",
    badCode: `// Wrong 1: default HTTP keep-alive, no error handling
const https = require('https');
https.get('https://api.example.com/data', (res) => {
  res.on('data', () => {});
  res.on('end', () => console.log('done'));
});
// Error: read ECONNRESET
// (no error listener - uncaught)

// Wrong 2: keep-alive agent with no timeout
const agent = new https.Agent({ keepAlive: true });
// Node default keep-alive is 5s - if server's is 60s, idle connections get reused
// but a load balancer with 30s idle_timeout resets them -> ECONNRESET

// Wrong 3: server crashed mid-request
// process dies during response streaming -> client sees ECONNRESET

// Wrong 4: writing to a socket the server closed
const socket = net.connect(3000, 'localhost');
socket.write('hello');   // server closed after idle timeout
// Error: read ECONNRESET

// Wrong 5: no retry on network errors
async function getUser(id) {
  return await fetch('https://api.example.com/user/' + id).then(r => r.json());
}
// one ECONNRESET -> whole request fails`,
    goodCode: `// Fix 1: always attach error handlers
const https = require('https');
const req = https.get('https://api.example.com/data', (res) => {
  res.on('data', () => {});
  res.on('end', () => console.log('done'));
});
req.on('error', (err) => {
  if (err.code === 'ECONNRESET') console.error('connection reset');
  else console.error(err);
});

// Fix 2: tune keep-alive timeouts to match server/proxy
const agent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 1000,     // TCP keepalive probes
  maxSockets: 50,
  timeout: 25000,           // close idle socket after 25s
  freeSocketTimeout: 4000,  // destroy free socket after 4s
});
// For Nginx proxy_read_timeout (default 60s), client timeout 25s
// ensures client closes first - no reuse of stale sockets

// Fix 3: fetch with retry on ECONNRESET
async function fetchRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fetch(url, { signal: AbortSignal.timeout(5000) });
    } catch (err) {
      if (i === retries - 1) throw err;
      if (err.cause?.code !== 'ECONNRESET' && err.code !== 'ECONNRESET') throw err;
      await new Promise(r => setTimeout(r, 200 * 2 ** i));
    }
  }
}

// Fix 4: axios with retry interceptor
const axios = require('axios');
axios.defaults.timeout = 5000;
axios.interceptors.response.use(null, async (error) => {
  if (error.code === 'ECONNRESET' && !error.config._retry) {
    error.config._retry = true;
    return axios(error.config);
  }
  return Promise.reject(error);
});

// Fix 5: for socket.io/WebSocket, handle reconnect
socket.on('close', (reason) => {
  console.log('socket closed:', reason);
  // reconnect logic (socket.io auto-reconnects)
});

// Fix 6: check server/load balancer idle timeout
// AWS ALB: default 60s idle_timeout
// nginx: proxy_read_timeout 60s
// Match client timeouts shorter than these`,
    steps: [
      "Attach an error handler to the request/socket - read the exact error code (ECONNRESET vs ECONNREFUSED)",
      "Check server logs for crashes or graceful restarts at the time of the error",
      "Check the load balancer/proxy idle timeout (AWS ALB default 60s, nginx proxy_read_timeout 60s)",
      "Tune client keep-alive: set timeout shorter than the server's idle timeout",
      "Add retry logic for idempotent requests (GET, PUT) - ECONNRESET is often transient",
      "For WebSockets, add reconnect logic (socket.io auto-reconnects; raw ws needs manual)"
    ],
    faqs: [
      {q: "What is the difference between ECONNRESET and ECONNREFUSED?", a: "ECONNREFUSED: the host is up but no process is listening on the port - the OS replies with RST immediately (connection never established). ECONNRESET: the connection was established, then the peer reset it (connection died mid-flight). Different causes and fixes."},
      {q: "Why does ECONNRESET happen on keep-alive connections?", a: "A load balancer or server closes idle connections after an idle_timeout. If the client's keep-alive window is longer, it may try to reuse a connection the server already closed - the server sends RST -> ECONNRESET. Match the client timeout shorter than the server idle_timeout."},
      {q: "Is ECONNRESET always a network problem?", a: "No. The server can also crash mid-response (OOM, uncaught exception) which triggers ECONNRESET on the client. Check server logs for crash entries at the same timestamp. Also check if the client is sending to a socket that was already closed."},
      {q: "How do I retry on ECONNRESET?", a: "Wrap the request in a retry loop with backoff. Only retry idempotent requests (GET, PUT). For POST, retry only if the server is idempotent (idempotency keys) - otherwise a retry might duplicate the action."},
      {q: "Does ECONNRESET happen in Docker/Kubernetes?", a: "Yes - common. The pod or container restarts, the service endpoint changes, or a healthcheck fails and traffic is dropped mid-request. Check pod restart counts (kubectl get pods), and check the pod's terminationGracePeriod - if too short, connections are reset before they drain."}
    ],
    related: ['econnrefused-connect-error', 'eaddrinuse-address-already-in-use'],
    deepDive: [
      {
        heading: 'ECONNRESET vs ECONNREFUSED vs ETIMEDOUT',
        blocks: [
          `ECONNREFUSED: the port is closed (no listener). The OS sends RST immediately - no connection established. ETIMEDOUT: no reply at all (firewall DROP, host unreachable). ECONNRESET: the connection was established, then the peer sent RST - it died mid-flight.`,
          `Reading the error code carefully matters: ECONNREFUSED -> start the service. ETIMEDOUT -> check firewall/routing. ECONNRESET -> check for crashes, idle timeouts, and add retry.`
        ]
      },
      {
        heading: 'The keep-alive race: why it happens',
        blocks: [
          `With HTTP keep-alive, the client holds a TCP socket open to reuse for the next request. If the server (or an intermediate proxy) closes the socket due to idle_timeout, the client does not know - the TCP FIN is in flight. When the client tries to reuse that socket, the server responds with RST -> ECONNRESET.`,
          `AWS ALB default idle_timeout is 60 seconds. nginx proxy_read_timeout is 60s. Node's http.Agent default keepAliveMsecs is 1000ms but there is no freeSocketTimeout by default - idle sockets live forever. Set freeSocketTimeout to something shorter than the proxy timeout, e.g. 30s.`
        ]
      },
      {
        heading: 'Server crashes: check the logs',
        blocks: [
          `If the server process crashes mid-response (uncaught exception, OOM kill), the TCP connection is closed without a proper HTTP response. The client sees ECONNRESET (not ECONNREFUSED - the connection was open when the crash happened).`,
          `Check the server's logs around the timestamp of the ECONNRESET. Look for uncaughtException, OOM killer messages in dmesg, or process restart events (systemd, PM2). If the server restarted, fix the crash - do not just add retry.`
        ]
      },
      {
        heading: 'Kubernetes: terminationGracePeriod and connection draining',
        blocks: [
          `In Kubernetes, when a pod is terminated (rolling update, scale down), it gets SIGTERM and the terminationGracePeriodSeconds (default 30s) to finish. If a request is in flight when the grace period ends, SIGKILL follows - the connection is reset (ECONNRESET on the client).`,
          `Fix: preStop hook with a sleep (e.g. 10s) before the app stops accepting new connections, and a long enough terminationGracePeriodSeconds (30-60s). The graceful shutdown of the HTTP server (server.close) should drain active connections.`
        ]
      }
    ],
    searchKeywords: ["econnreset", "node econnreset", "connection reset by peer node", "read econnreset", "econnreset nodejs fix"]
  },
  {
    slug: 'err-module-not-found-esm',
    title: "Fix Node.js: ERR_MODULE_NOT_FOUND (ESM import not found)",
    exactMessage: "Error [ERR_MODULE_NOT_FOUND]: Cannot find module '/path/to/file' imported from /path/to/entry.js",
    metaTitle: "Fix Node.js ERR_MODULE_NOT_FOUND (ESM)",
    metaDescription: "Fix Node.js ERR_MODULE_NOT_FOUND in ESM. Add the .js extension, check package.json exports, and verify the package is installed with real fixes.",
    shortAnswer: "Node.js ERR_MODULE_NOT_FOUND is the ESM-specific module not found error. In ESM, relative imports must include the file extension (import './utils.js' not './utils'), and package imports must match the package.json exports field. Fix by adding the .js extension to relative imports, verifying the package is installed, and checking that the subpath is exported in the package's exports map.",
    cause: "ESM enforces stricter module resolution than CommonJS. In CJS, require('./utils') tries .js, .json, and index.js automatically. In ESM, import './utils' fails with ERR_MODULE_NOT_FOUND - the extension is required (import './utils.js'). For package imports, the package.json exports field defines what can be imported: if it only exports '.', then import 'pkg/subpath' fails. ESM also has strict case sensitivity (even on macOS/Windows). Common causes: missing .js extension in a relative import, subpath not listed in exports, package not installed, wrong file name case, or directory imports (ESM does not support import './folder' for index.js).",
    badCode: `// Wrong 1: relative import missing .js extension
import { helper } from './utils';
// ERR_MODULE_NOT_FOUND: Cannot find module '/app/src/utils'
// (ESM does not auto-append .js)

// Wrong 2: importing a directory
import { handler } from './routes';
// ESM does not auto-resolve ./routes/index.js
// ERR_MODULE_NOT_FOUND

// Wrong 3: subpath not in package.json exports
import { something } from 'pkg/submodule';
// if pkg's package.json exports only has "." (root)
// ERR_MODULE_NOT_FOUND: Package subpath is not defined by "exports"

// Wrong 4: case mismatch (macOS/Windows too, ESM is case-sensitive)
import { helper } from './Utils.js';
// actual file: utils.js - case differs
// ERR_MODULE_NOT_FOUND

// Wrong 5: TypeScript path alias not resolved in ESM
import { helper } from '@/utils';
// tsconfig paths only works with a bundler or ts-node
// plain node with ESM cannot resolve @/ - ERR_MODULE_NOT_FOUND`,
    goodCode: `// Fix 1: add the .js extension (even in .ts source when targeting ESM)
import { helper } from './utils.js';
// TypeScript: set "moduleResolution": "NodeNext" - the .js stays in emitted code

// Fix 2: import the file directly, not the directory
import { handler } from './routes/index.js';

// Fix 3: package.json exports for the package you maintain
// package.json:
{
  "name": "my-pkg",
  "type": "module",
  "exports": {
    ".": "./index.js",
    "./submodule": "./sub.js",
    "./utils/*": "./utils/*.js"
  }
}
// now import 'my-pkg/submodule' and import 'my-pkg/utils/date' work

// Fix 4: case must match exactly
import { helper } from './utils.js';

// Fix 5: TypeScript path alias with tsc
// tsconfig.json:
{
  "compilerOptions": {
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }
  }
}
// build with tsc - paths are rewritten in output
// for ts-node ESM: use tsconfig-paths/register or tsx

// Fix 6: for dynamic import in CJS, import the .js file
const { helper } = await import('./utils.js');

// Fix 7: import map (Node 21+) - subpath remapping
// package.json:
{
  "imports": {
    "#utils": "./src/utils/index.js"
  }
}
// import { helper } from '#utils';`,
    steps: [
      "Read the error - it names the module path that failed",
      "Check if it is a relative import (./ or ../) - add the .js extension",
      "If it is a directory import (./routes) - point at the file (./routes/index.js)",
      "If it is a package import - check node_modules/pkg exists and its package.json exports includes the subpath",
      "Check the file name case - ESM is case-sensitive even on macOS",
      "For TypeScript path aliases - ensure the build rewrites them or use tsx"
    ],
    faqs: [
      {q: "What is the difference between MODULE_NOT_FOUND and ERR_MODULE_NOT_FOUND?", a: "MODULE_NOT_FOUND (no ERR prefix) is the CommonJS error - require() could not find the package. ERR_MODULE_NOT_FOUND is the ESM error - import could not resolve. ESM is stricter: it needs extensions and package exports."},
      {q: "Why does import './utils' fail but require('./utils') works?", a: "CommonJS auto-appends .js, .json, and index.js during resolution. ESM does not - the spec requires the full path including extension. This is intentional: ESM resolution is deterministic and faster."},
      {q: "Do I need .js in TypeScript source too?", a: "For ESM output (module: NodeNext / ESNext), yes - write import './utils.js' in .ts source. TypeScript keeps the extension in the emitted .js. With moduleResolution: bundler, you can omit it - the bundler resolves."},
      {q: "What are package.json exports?", a: "The exports field maps subpaths to files: {'.': './index.js', './sub': './sub.js'}. ESM only allows importing paths listed in exports. This replaces the older main/module fields for modern packages."},
      {q: "Why is ESM case-sensitive on macOS?", a: "macOS filesystem is case-insensitive by default (HFS+, APFS), but Node's ESM resolver is case-sensitive by design. The file system will find the file, but ESM's resolver will check the exact case. Use the exact case as on disk."}
    ],
    related: ['cannot-use-import-statement-outside-module', 'err-require-esm'],
    deepDive: [
      {
        heading: 'ESM vs CJS module resolution',
        blocks: [
          `CJS: require('./utils') tries utils.js, utils.json, utils/index.js. ESM: import './utils' fails - needs ./utils.js. The rule exists because ESM resolution must be deterministic - no guessing about file extensions.`,
          `For packages: CJS uses the main field in package.json. ESM uses the exports field (which can map subpaths and conditions). If a package has no exports field, ESM falls back to main - but subpath imports (pkg/sub) still fail.`
        ]
      },
      {
        heading: 'TypeScript and .js extensions',
        blocks: [
          `When targeting ESM (module: NodeNext), TypeScript requires you to write \`import './utils.js'\` even in .ts source. This looks odd (the file is utils.ts) but the compiler rewrites to .js at build time.`,
          `If you dislike the .js-in-.ts convention, use \`moduleResolution: "bundler"\` - then extensions are optional. But the output must be bundled (Vite, esbuild) - plain \`tsc\` with bundler mode produces imports the runtime cannot resolve.`
        ]
      },
      {
        heading: 'package.json exports: what is importable',
        blocks: [
          `\`"exports": { ".": "./index.js", "./sub": "./sub.js" }\` - consumers can \`import 'pkg'\` and \`import 'pkg/sub'\`. Anything else is blocked - the subpath is not defined. This is intentional: the package author controls the public API.`,
          `Wildcards: \`"./utils/*": "./utils/*.js"\` allows \`import 'pkg/utils/date'\` -> \`./utils/date.js\`. The * is substituted. The author should export only documented subpaths - a missing one gives ERR_MODULE_NOT_FOUND.`
        ]
      },
      {
        heading: 'Import maps: Node 21+ subpath imports',
        blocks: [
          `For internal monorepo imports, add an imports field to package.json: \`"imports": { "#utils": "./src/utils/index.js" }\`. Then \`import '#utils'\` works inside the package.`,
          `The # prefix distinguishes these from package imports - they are internal to the package. Only available inside the package itself, not from consumers. Useful for aliases without a bundler.`
        ]
      }
    ],
    searchKeywords: ["err_module_not_found", "esm module not found node", "node err module not found", "esm import extension", "node esm module not found"]
  }

];
