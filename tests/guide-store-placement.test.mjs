import assert from "node:assert/strict";
import test from "node:test";
import { guideStorePlacement } from "../src/lib/guide-store-placement.mjs";
import { PRODUCT } from "../src/lib/product.js";
import { clickEventForLink, createAnalyticsController, sanitizeAnalyticsEvent } from "../src/lib/site-analytics.mjs";

test("only one guide gets earlier store links, with a safe opt-out", () => {
  assert.equal(guideStorePlacement(), "best-after-table");
  assert.equal(guideStorePlacement("best"), "best-after-table");
  assert.equal(guideStorePlacement("solo"), "solo-after-setup");
  for (const value of ["off", "", "both", "best,solo", "other"]) {
    assert.equal(guideStorePlacement(value), null);
  }
});

for (const [mode, path] of [
  ["best", "/learn/best-period-tracking-apps-for-men"],
  ["solo", "/learn/track-period-without-sharing-an-app"],
]) {
  test(mode + " uses existing opt-in store clicks with just the public guide, placement and platform", () => {
    const placement = guideStorePlacement(mode);
    const scope = { dataset: { mmPlacement: placement, mmContext: path } };
    const win = { location: { pathname: path } };
    const controller = createAnalyticsController(win, "G-MOODMAPTEST");
    for (const [platform, href] of [["ios", PRODUCT.appStoreUrl], ["android", PRODUCT.playStoreUrl]]) {
      const anchor = {
        dataset: {},
        getAttribute: (key) => key === "href" ? href : null,
        closest: (selector) => ["[data-mm-placement]", "[data-mm-context]"].includes(selector) ? scope : null,
      };
      const hit = clickEventForLink(anchor, PRODUCT.siteUrl + path);
      assert.equal(hit.name, "store_click");
      assert.deepEqual(sanitizeAnalyticsEvent(hit.name, hit.params), { platform, placement, content_path: path });
      assert.equal(controller.track(hit.name, hit.params), false);
      assert.equal(win.dataLayer, undefined);
    }
  });
}
