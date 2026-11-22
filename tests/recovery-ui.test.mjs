import test from "node:test";
import assert from "node:assert/strict";
import React, { act } from "react";
import { installDom } from "./helpers/dom.mjs";
import { loadJsx } from "./helpers/load-jsx.mjs";

test("recovery preserves the request ID after failure, prevents double submits, and renews it for a new link", async () => {
  const dom = installDom("https://moodmap-app.com/account");
  const originalFetch = globalThis.fetch;
  let root;
  const requests = []; let finish;
  globalThis.fetch = async (url, options) => {
    requests.push({ url, ...JSON.parse(options.body) });
    return new Promise((resolve) => { finish = (status) => resolve({ ok: status === 200, json: async () => ({ ok: status === 200, message: status === 200 ? "Check your inbox." : "Try again shortly." }) }); });
  };
  try {
    const { createRoot } = await import("react-dom/client");
    const { fireEvent } = await import("@testing-library/dom");
    const { default: Account } = await loadJsx("src/pages/account.js", { "next/head": () => null });
    const container = document.createElement("div"); document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(React.createElement(Account)));
    const input = document.querySelector("input"); const form = document.querySelector("form");
    const button = () => document.querySelector("button[type='submit']");
    await act(async () => fireEvent.change(input, { target: { value: "buyer@example.com" } }));
    await act(async () => { fireEvent.submit(form); fireEvent.submit(form); });
    assert.equal(requests.length, 1); assert.equal(button().disabled, true); assert.equal(input.disabled, true);
    assert.equal(requests[0].email, "buyer@example.com"); assert.match(requests[0].requestId, /^[a-f0-9]{32}$/);
    await act(async () => finish(503));
    assert.equal(button().textContent, "Try again"); assert.equal(button().disabled, false);
    await act(async () => fireEvent.submit(form));
    assert.equal(requests[1].requestId, requests[0].requestId);
    await act(async () => finish(200));
    assert.equal(button().textContent, "Send a new link");
    await act(async () => fireEvent.submit(form));
    assert.notEqual(requests[2].requestId, requests[1].requestId);
    await act(async () => finish(200));
    for (const request of requests) assert.equal(request.url, "/api/recover-web-purchase");
    assert.equal(document.querySelector("a[href*='activate?']"), null);
  } finally {
    if (root) await act(async () => root.unmount());
    globalThis.fetch = originalFetch;
    dom.restore();
  }
});
