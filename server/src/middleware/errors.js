export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'Uploaded file is too large.' });
  }

  console.error(err);
  const status = err.status || 500;
  return res.status(status).json({
    message: status === 500 ? 'Unexpected server error.' : err.message
  });
}
