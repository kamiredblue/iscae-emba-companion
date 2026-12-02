import assert from "node:assert/strict";
import test from "node:test";
import { localAddress, waitFor } from "../scripts/local-runtime.mjs";

test("local launcher refuses remote addresses and URL payloads", () => {
  assert.deepEqual(localAddress("http://localhost:3000"), {
    url: "http://localhost:3000",
    host: "127.0.0.1",
    port: 3000,
  });
  assert.equal(localAddress("http://127.0.0.1:3100").port, 3100);
  for (const url of [
    "https://example.com",
    "http://user:password@localhost:3000",
    "http://localhost:3000/?command=x",
    "file:///C:/Windows",
    "http://localhost:3000/other",
  ])
    assert.throws(() => localAddress(url), /lanceur|URL/);
});
test("startup stops on a failed service rather than waiting indefinitely", async () => {
  await assert.rejects(
    () =>
      waitFor(async () => false, {
        children: [{ exitCode: 1, signalCode: null }],
        timeout: 50,
        description: "test",
      }),
    /Arret inattendu/,
  );
  await assert.rejects(
    () =>
      waitFor(async () => false, {
        children: [
          { exitCode: null, signalCode: null, launchError: new Error("spawn") },
        ],
        timeout: 50,
        description: "test",
      }),
    /creer le processus/,
  );
  await waitFor(async () => true, { timeout: 50 });
});
test("assistant model detection accepts explicit and implicit latest tags", async () => {
  const { modelInstalled } = await import("../scripts/local-runtime.mjs");
  assert.equal(modelInstalled(["ministral-3:8b"], "ministral-3:8b"), true);
  assert.equal(modelInstalled(["llama3:latest"], "llama3"), true);
  assert.equal(modelInstalled(["qwen3.5:9b"], "ministral-3:8b"), false);
  assert.equal(modelInstalled([], "ministral-3:8b"), false);
});
