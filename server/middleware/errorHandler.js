// One place that turns any error into a clean JSON reply.
// Users get a friendly message; technical details only go to the server log.

export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

// Express recognises an error handler by its 4 arguments.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
  }

  // 4xx errors are safe to explain (e.g. validation problems).
  return res.status(status).json({
    error: err.message || 'Bad request',
    ...(err.details ? { details: err.details } : {}),
  });
}
