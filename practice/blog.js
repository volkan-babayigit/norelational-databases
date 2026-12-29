// Run with mongosh --file practice/blog.js. Each run creates a fresh database.
const lab = db.getSiblingDB("nrdb_practice_" + new ObjectId().toHexString());
print("Database", lab.getName());
const users = lab.users;
const posts = lab.posts;
const comments = lab.comments;

function check(label, value, expected) {
  print(label, JSON.stringify(value));
  if (JSON.stringify(value) !== JSON.stringify(expected)) throw Error(label);
}

function ids(label, collection, filter, expected) {
  const results = collection.find(filter).sort({ _id: 1 }).toArray();
  check(label, results.map(doc => doc._id), expected);
}

// Sessions 1 and 2. Use short string IDs for the slide queries.
users.insertOne({ _id: "1", name: "Alice", address: { city: "Paris", country: "France" }, bio: "Writer" });
users.insertOne({ _id: "2", name: "Bob", skills: ["JavaScript", "MongoDB", "Node.js"] });
users.insertOne({ _id: "3", name: "Carol", address: { city: "Lyon", country: "France" } });
printjson(users.find().toArray());
check("Embedded city", users.findOne({ "address.city": "Paris" }).name, "Alice");

posts.insertMany([
  { _id: "1", userId: "1", title: "MongoDB basics", content: "Documents", createdAt: "2024-01-15" },
  { _id: "2", userId: "1", title: "SQL to BSON", content: "Modeling", createdAt: "2024-01-16" },
  { _id: "3", userId: "2", title: "Node.js", content: "Events", createdAt: "2024-01-17" },
  { _id: "4", userId: "2", title: "Express", content: "Routes", createdAt: "2024-01-18" },
  { _id: "5", userId: "3", title: "CSS", content: "Layout", createdAt: "2024-01-19" },
]);
comments.insertMany(["1", "2", "3", "3", "4", "5"].map((postId, i) => ({
  _id: String(i + 1), postId, userId: String(i % 3 + 1),
  content: ["Useful example", "Try nesting", "More on streams?", "Thanks", "Looks good", "Great tip"][i],
  createdAt: "2024-01-" + (15 + i),
})));
check("Initial counts", [users.countDocuments({}), posts.countDocuments({}), comments.countDocuments({})], [3, 5, 6]);
ids("Alice's posts", posts, { userId: "1" }, ["1", "2"]);
ids("Comments on post 3", comments, { postId: "3" }, ["3", "4"]);
check("Newest", posts.find().sort({ createdAt: -1 }).limit(1).toArray()[0]._id, "5");
printjson(posts.find({}, { title: 1, createdAt: 1, _id: 0 }).toArray());
check("Second page", posts.find().sort({ title: 1 }).skip(2).limit(2).toArray().map(p => p.title), ["MongoDB basics", "Node.js"]);

const first = { _id: "1" };
posts.updateOne(first, { $set: { content: "BSON documents" } });
check("Content", posts.findOne(first).content, "BSON documents");
posts.updateOne(first, { $set: { views: 0 } });
check("Initial views", posts.findOne(first).views, 0);
posts.updateOne(first, { $inc: { views: 5 } });
check("Increment", posts.findOne(first).views, 5);
posts.updateOne(first, { $unset: { views: "" } });
check("Unset", posts.countDocuments({ views: { $exists: true } }), 0);
check("Deleted comment", comments.deleteOne({ _id: "6" }).deletedCount, 1);
posts.updateMany({ _id: { $in: ["1", "3"] } }, { $set: { tags: ["node", "mongodb"] } });
ids("Array membership", posts, { tags: "mongodb" }, ["1", "3"]);

// Session 3. A scalar matches an array element. Bounds on views apply together.
check("Views initialized", posts.updateMany({}, { $set: { views: 0 } }).modifiedCount, 5);
check("Status added", posts.updateMany({ status: { $exists: false } }, { $set: { status: "published" } }).modifiedCount, 5);
check("Remove comments on post 2", comments.deleteMany({ postId: "2" }).deletedCount, 1);
ids("Positive views initially", posts, { views: { $gt: 0 } }, []);
posts.updateOne(first, { $inc: { views: 5 } });
posts.updateOne({ _id: "2" }, { $inc: { views: 120 } });
ids("Positive views", posts, { views: { $gt: 0 } }, ["1", "2"]);
ids("Other authors", posts, { userId: { $ne: "1" } }, ["3", "4", "5"]);
ids("Early comments", comments, { createdAt: { $lt: "2024-01-18" } }, ["1", "3"]);
ids("Has bio", users, { bio: { $exists: true } }, ["1"]);
ids("First two authors", posts, { userId: { $in: ["1", "2"] } }, ["1", "2", "3", "4"]);
ids("Inclusive range", posts, { views: { $gte: 0, $lte: 100 } }, ["1", "3", "4", "5"]);
ids("Missing tags", posts, { tags: { $exists: false } }, ["2", "4", "5"]);
ids("Exclusive range", posts, { views: { $gt: 0, $lt: 10 } }, ["1"]);

function explain(cursor, expected) {
  const stats = cursor.explain("executionStats").executionStats;
  const stages = [];
  for (let stage = stats.executionStages; stage; stage = stage.inputStage) stages.push(stage.stage);
  printjson({ stages, examined: stats.totalDocsExamined, returned: stats.nReturned });
  if (!stages.includes(expected) || stats.nReturned !== 2) throw Error("Unexpected query plan");
}
const byUser = () => posts.find({ userId: "1" });
explain(byUser(), "COLLSCAN");

// Session 4. Keep references and normalize optional tags into arrays.
posts.updateMany({ tags: { $exists: false } }, { $set: { tags: [] } });
posts.createIndex({ userId: 1 });
explain(byUser(), "IXSCAN");
posts.createIndex({ userId: 1, createdAt: -1 });
explain(byUser().sort({ createdAt: -1 }), "IXSCAN");
printjson(posts.aggregate([
  { $group: { _id: "$userId", posts: { $sum: 1 }, averageViews: { $avg: "$views" } } },
  { $sort: { posts: -1, _id: 1 } },
]).toArray());
