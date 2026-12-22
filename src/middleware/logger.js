// Application-level middleware: one line per request (Lecture 6)
// GET /api/v1/... 200 3.4 ms
export function requestLogger(req, res, next) {
  const start = performance.now();
  res.on("finish", () => {
    const ms = (performance.now() - start).toFixed(1);
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms} ms`);
  });
  next(); // without next() the request hangs
}
