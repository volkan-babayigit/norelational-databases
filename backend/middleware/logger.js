module.exports = function logger(req, res, next) {
  const path = req.path;
  res.once("finish", () => console.log(req.method, path, res.statusCode));
  next();
};
