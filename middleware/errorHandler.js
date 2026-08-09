// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ detail: err.message || "Something went wrong" });
}

module.exports = errorHandler;
