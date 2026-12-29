const { MongoClient } = require("mongodb");

const URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const client = new MongoClient(URI);

async function main() {
  await client.connect();
  try {
    const users = client.db("blog_db").collection("users");
    await users.deleteMany({});

    await users.insertOne({
      name: "Alice", email: "alice@example.com",
      address: { city: "Paris", country: "France" },
    });
    await users.insertOne({
      name: "Bob", email: "bob@example.com", skills: ["JavaScript", "MongoDB", "Node.js"],
    });
    await users.insertMany([
      { name: "Camille", email: "camille@example.com", address: { city: "Lyon", country: "France" } },
      { name: "David", email: "david@example.com", address: { city: "Lille", country: "France" }, skills: ["SQL"] },
      { name: "Eve", email: "eve@example.com", address: { city: "Luxembourg City", country: "Luxembourg" }, skills: ["Go", "Kubernetes"] },
      { name: "Frank", email: "frank@example.com", skills: ["TypeScript", "React", "Next.js"] },
      { name: "Grace", email: "grace@example.com", address: { city: "Madrid", country: "Spain" }, skills: ["Musician", "Composer"] },
    ]);

    const all = await users.find().toArray();
    for (const user of all) console.log(user.name);

    const paris = await users.findOne({ "address.city": "Paris" });
    console.log("Paris", paris);

    const french = await users.find({ "address.country": "France" }).toArray();
    for (const user of french) console.log("France", user.name);

    const skilled = await users.find({ skills: { $exists: true } }).toArray();
    for (const user of skilled) console.log("Skills", user.name);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
