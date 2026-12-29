const assert = require("node:assert/strict");
const app = require("./server");
const server = app.listen(0, "127.0.0.1", async () => {
  try {
    const url = "http://127.0.0.1:" + server.address().port;
    const get = path => fetch(url + path).then(r => r.json());
    const send = body => fetch(url + "/posts", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    assert.equal((await get("/users")).length, 2);
    const posts = await get("/posts");
    assert.equal(posts.length, 3);
    assert.deepEqual(await get("/posts/1"), posts[0]);
    assert.equal((await send({ title: "Missing fields" })).status, 400);
    const response = await send(posts[0]);
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), posts[0]);
  } finally {
    server.close();
  }
});
