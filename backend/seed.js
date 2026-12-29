require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/user");
const Post = require("./models/post");

// Load seed data from the JSON files in data/
const usersData = require("./data/users.json");
const postsData = require("./data/posts.json");

const URI = process.env.MONGODB_URI || "mongodb://localhost:27017/blog_db";

async function main() {
  await mongoose.connect(URI);

  try {
    await Post.deleteMany({});
    await User.deleteMany({});
    const users = await User.insertMany(usersData);
    const posts = await Post.insertMany(postsData);
    console.log("Inserted", users.length, "users and", posts.length, "posts");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
