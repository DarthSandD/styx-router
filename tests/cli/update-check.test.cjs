const test = require("node:test");
const assert = require("node:assert/strict");
const { compareVersions, checkForUpdate, formatUpdateNotice } = require("../../cli/src/cli/utils/updateCheck");

test("compareVersions orders releases and prereleases", () => {
  assert.equal(compareVersions("0.1.2", "0.1.1"), 1);
  assert.equal(compareVersions("0.1.1", "0.1.1"), 0);
  assert.equal(compareVersions("1.0.0", "1.0.0-beta.1"), 1);
  assert.equal(compareVersions("1.0.0-beta.2", "1.0.0-beta.10"), -1);
  assert.equal(compareVersions("garbage", "0.0.1"), -1);
});
test("checkForUpdate returns newer, null otherwise, never rejects", async () => {
  const fake = (version) => (url, opts, cb) => {
    const { EventEmitter } = require("events");
    const res = new EventEmitter(); res.statusCode = 200; res.resume = () => {};
    const req = new EventEmitter(); req.destroy = () => {};
    process.nextTick(() => { cb(res); res.emit("data", JSON.stringify({ version })); res.emit("end"); });
    return req;
  };
  assert.equal(await checkForUpdate({ name: "styx-router", currentVersion: "0.1.1", get: fake("0.1.2") }), "0.1.2");
  assert.equal(await checkForUpdate({ name: "styx-router", currentVersion: "0.1.2", get: fake("0.1.2") }), null);
  assert.equal(await checkForUpdate({ name: "styx-router", currentVersion: "0.1.1", skip: true, get: fake("9.9.9") }), null);
});
test("notice names versions and install command", () => {
  assert.match(formatUpdateNotice("0.1.1", "0.1.2", "npm i -g styx-router@latest"), /v0\.1\.2.*current: v0\.1\.1/);
});
