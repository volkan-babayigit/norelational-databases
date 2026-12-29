// ------------------------------------------------------------
// Lab 01 - From the terminal to Node.js
// ------------------------------------------------------------
// In session 1 you typed MongoDB commands directly in mongosh:
//
//   db.books.insertOne({ title: "Dune", author: "Frank Herbert" })
//   db.books.find()
//
// Here you will write the exact same operations, but as a Node.js
// script. The MongoDB driver translates your JavaScript calls into
// the same commands mongosh sends to the database.
// ------------------------------------------------------------

const { MongoClient } = require("mongodb");

// The connection string tells the driver where MongoDB is running.
// "mongodb://localhost:27017" is the default for a local installation.
const URI = process.env.MONGODB_URI || "mongodb://localhost:27017";

// MongoClient is the entry point to the driver.
// You create one client per application.
const client = new MongoClient(URI);

// ------------------------------------------------------------
// Everything that talks to the database must happen inside an
// async function, because network calls take time.
// "await" pauses execution until the operation completes.
// ------------------------------------------------------------
async function main() {
  await client.connect();
  try {
    const books = client.db("book_db").collection("books");
    await books.deleteMany({});

    await books.insertOne({
      title: "The Little Prince",
      publisher: { name: "Gallimard", country: "France" },
    });
    await books.insertOne({ title: "Dune", tags: ["desert", "politics", "science fiction"] });
    await books.insertMany([
      { title: "The Stranger", publisher: { name: "Gallimard", country: "France" }, tags: ["novel"] },
      { title: "The Hobbit", publisher: { name: "Allen & Unwin", country: "UK" } },
      { title: "Kindred", tags: ["history", "time travel"] },
      { title: "Persepolis", publisher: { name: "L'Association", country: "France" }, tags: ["memoir", "comics"] },
      { title: "Frankenstein", tags: ["gothic", "fiction"] },
    ]);

    const all = await books.find().toArray();
    for (const book of all) console.log(book.title);

    const fromFrance = { "publisher.country": "France" };
    const first = await books.findOne(fromFrance);
    console.log("First French publication", first?.title);
    const french = await books.find(fromFrance).toArray();
    console.log("Published in France", french.length);
    for (const book of french) console.log(book.title);

    const tagged = await books.find({ tags: { $exists: true } }).toArray();
    for (const book of tagged) console.log(book.title, book.tags);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
