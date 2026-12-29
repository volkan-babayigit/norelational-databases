// Session 6. Run this standalone before switching to the database-backed API.
const express = require("express");
const logger = require("../middleware/logger");
const validatePost = require("../middleware/validatePost");
const app = express();
app.use(logger);
app.use(express.json());

const users = require("../data/users.json").slice(0, 2);
const posts = require("../data/posts.json").slice(0, 3);
app.get("/users", (req, res) => res.json(users));
app.get("/posts", (req, res) => res.json(posts));
app.get("/posts/:id", (req, res) => res.json(posts[0]));
app.post("/posts", validatePost, (req, res) => res.status(201).json(req.body));

if (require.main === module) app.listen(3000);
module.exports = app;
