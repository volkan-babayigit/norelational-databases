const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const { once } = require("node:events");

async function check() {
  const port = 37684;
  const server = spawn(process.execPath, ["server.js"], {
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "inherit"],
  });
  try {
    await Promise.race([
      once(server.stdout, "data"),
      once(server, "exit").then(() => { throw Error("Server stopped"); }),
    ]);
    for (const [path, count] of [["/users", 7], ["/users/from-france", 3], ["/users/skilled", 5]]) {
      const response = await fetch("http://127.0.0.1:" + port + path);
      assert.equal(response.status, 200);
      const rows = await response.json();
      assert.equal(rows.length, count);
      if (path.endsWith("france")) assert.ok(rows.every(row => row.address.country === "France"));
      if (path.endsWith("skilled")) assert.ok(rows.every(row => row.skills.length > 0));
      console.log(path, count);
    }
  } finally {
    server.kill();
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
