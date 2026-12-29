// Run against the seeded lab API. Remove only the post created by this check.
const assert = require("node:assert/strict");
const base = "http://127.0.0.1:" + (process.env.PORT || 3000);
async function request(method, path, status, body) {
  const res = await fetch(base + path, {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  assert.equal(res.status, status, method + " " + path);
  console.log(method, path, status);
  if (status !== 204) return res.json();
}
async function check() {
  const [author] = await request("GET", "/users", 200);
  await request("POST", "/posts", 400, { title: "Missing content" });
  const post = await request("POST", "/posts", 201, {
    title: "Draft", content: "A short post", author: author._id,
  });
  const path = "/posts/" + post._id;
  try {
    const all = await request("GET", "/posts", 200);
    assert.ok(all.some(row => row._id === post._id));
    assert.equal((await request("GET", path, 200)).author._id, author._id);
    await request("PUT", path, 200, { title: "Published" });
    const saved = await request("GET", path, 200);
    assert.equal(saved.title, "Published");
    assert.equal(saved.content, post.content);
  } finally {
    await request("DELETE", path, 204);
  }
  await request("GET", path, 404);
  await request("DELETE", path, 404);
}
check().catch(error => { console.error(error); process.exitCode = 1; });
