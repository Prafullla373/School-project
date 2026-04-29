module.exports = function notFound(req, res) {
  return res.status(404).json({
    success: false,
    data: {},
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
};

