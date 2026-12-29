# Exploring the blog API

These observations refer to the starter code at `e24f351`. The services on this branch now query MongoDB.

## Request flow

**1. Backend folders**

| Folder | Role |
| --- | --- |
| routes | Match a method and path to a controller. |
| middleware | Run shared request checks. The original auth example simply calls next. |
| controllers | Read the request, call a service and choose the response code and body. |
| services | Implement reads, inserts, updates and deletes. |
| models | Define Mongoose schemas, defaults and references. |
| data | Store the user and post fixtures loaded by seed.js. |
| tests | Exercise the API over HTTP with Playwright. |
| grading | Hold the grading script and the generated JSON and HTML report. |
| test-results | Record the last test run and failure artifacts. |

Installing dependencies creates node_modules. The added practice folder holds the standalone middleware exercise and integration checks.

**2. Mounts**
server.js mounts routes/users.js at `/users` and routes/posts.js at `/posts`.

**3. GET /posts/:id**
server.js parses the request and dispatches it to routes/posts.js. middleware/auth.js logs and calls next. The router matches GET /:id. controllers/posts.js calls getOne, which passes req.params.id to services/posts.js. Originally findById returned null. The completed service uses models/post.js to query MongoDB and populate the User reference. The controller sends the document as JSON, a 404 for a missing post, or a 500 for an unexpected error.

## Starter behavior observed locally

**4.** GET /users returned 200. The two records came from an array inside findAll in services/users.js. Starting a database connection did not make the array a database query.

**5.** GET /users/6aef672b31677b579035f3ea returned 404 with `{"error":"User not found"}`. Line 38 of the original services/users.js returned null for every ID. The list endpoint and the single-record endpoint had independent implementations.

**6.** POST /users with the sample name and email returned 201 with JSON `null`. The controller sent the result of create, whose stub returned null on line 47. The success code alone did not prove a write occurred.

## Models and HTTP

**7.** The comments in models/user.js and fixtures in data/users.json specify required string fields name and email, a string array skills, an embedded address with city and country, and an optional avatar string.

**8.** Post.author stores a Mongoose ObjectId. The User reference tells Mongoose which model to query during population. It does not enforce a foreign key constraint.

**9.** Population replaces the ID in the returned post with an author object containing _id and the available name, email and avatar fields. Without population the serialized value is an ID string. A missing referenced user yields null.

**10.** Date.now is passed as a function. Mongoose calls it when a new post has no createdAt value. Clients may omit that field.

**11.** getAll, getOne and update return 200. create returns 201 and remove returns 204.

**12.** HTTP 204 acknowledges success with no response body. Clients should skip JSON parsing.

**13.** The stub returned null unconditionally. User.findById now returns a matching record or null for an absent, well-formed ID. An invalid ID can cause a cast error.

## Tests and seeding

**14.** Serial execution keeps the create, read, update, delete and absence checks in order. Running deletion first would invalidate later reads. A failed serial step skips the remaining tests in that group.

**15.** The user GET by created ID, PUT, DELETE and GET after deletion all use userId. Without the POST result they would lack a valid target. Tests using the seeded ID or the fixed unknown ID have independent inputs.

**16.** Stable IDs let data/posts.json reference authors consistently after a reset. The seeded Alice ID also appears as SEEDED_USER_ID in tests/api.spec.js. The IDs originate in data/users.json, which seed.js imports.

**17.** From backend, `npm run seed` inserted 7 users and 14 posts into the isolated test database.

## Service summary

Each resource has five operations. findAll uses find, findById uses findById, create uses create, update uses findByIdAndUpdate with the updated result requested, and remove uses findByIdAndDelete. The User schema needed completion. Post was provided. GET /posts returns an array of posts with a populated author, for example an object with Alice's ID, name, email and avatar. The stored reference stays unchanged.
