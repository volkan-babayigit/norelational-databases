# Blog REST API

The Express application serves ten routes for users and posts. It stores documents in MongoDB through Mongoose and populates the author on post reads and writes.

## Run locally or with Atlas

```sh
git clone --branch 03-restAPI https://github.com/volkan-babayigit/norelational-databases.git
cd norelational-databases/backend
npm ci
```

Copy `.env.example` to `.env` in backend. Keep the default for a local MongoDB instance or set MONGODB_URI to an Atlas connection string that includes a dedicated lab database. The server and seed script read the same file. Keep credentials out of Git.

**Seeding replaces the users and posts in the selected database.** Use a disposable lab database. The seed adds seven users and fourteen posts.

```sh
npm run seed
npm start
```

Open frontend/index.html in a browser. The API listens on port 3000 by default. The starter authentication middleware is a demonstration only. Run this project as a local lab.

| Method | Path for each of users and posts | Success |
| --- | --- | --- |
| GET | /users or /posts | 200 with an array |
| GET | /users/:id or /posts/:id | 200 with one document |
| POST | /users or /posts | 201 with the created document |
| PUT | /users/:id or /posts/:id | 200 with the updated fields and remaining document |
| DELETE | /users/:id or /posts/:id | 204 with an empty body |

Use a user ID as author when creating a post. Include title and content. Missing post fields return 400. A well-formed ID that has no match returns 404 on read, update or deletion.

## Verify

From backend, run `npm test` against the seeded lab database. Playwright can start the server on port 3000. The suite covers 21 scenarios. With the API running, `node practice/lifecycle.js` also checks missing fields, list membership, partial updates, deletion and repeated deletion.

For the earlier standalone exercise run `node practice/check.js` or start its mock server with `node practice/server.js` while port 3000 is free. See [the exploration notes](questions/notes.md) for the 17 questions and [the data model](https://github.com/volkan-babayigit/norelational-databases/tree/01-intro/practice) for the shell exercises.
