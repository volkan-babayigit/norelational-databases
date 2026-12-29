const mongoose = require("mongoose");

module.exports = function validatePost(req, res, next) {
  const { title, content, author } = req.body || {};
  if (![title, content].every(value => typeof value === "string" && value.trim()) ||
      !mongoose.isObjectIdOrHexString(author)) {
    return res.status(400).json({ error: "Provide title, content and a valid author ID" });
  }
  next();
};
