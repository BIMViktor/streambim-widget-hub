import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_FILTERS, matches, readFilters } from "../.test-build/catalog-filters.js";
import { sanitizeItem } from "../.test-build/sanitize.js";

const repo = (changes = {}) => sanitizeItem({
  name: "example", owner: "BIMViktor", fullName: "BIMViktor/example",
  url: "https://github.com/BIMViktor/example", description: "A StreamBIM demo",
  topics: [], type: "widget", ...changes,
});

test("untagged projects require an explicit choice, including when searching", () => {
  const item = repo();
  assert.equal(item.listing, "untagged");
  assert.equal(matches(item, DEFAULT_FILTERS), false);
  assert.equal(matches(item, { ...DEFAULT_FILTERS, q: "BIMViktor" }), false);
  assert.equal(matches(item, { ...DEFAULT_FILTERS, includeUntagged: true }), true);
});

test("only topics or the exact featured library can put a project in the default catalog", () => {
  assert.equal(repo({ listing: "tagged", isOfficial: true }).listing, "untagged");
  const widget = repo({ topics: ["streambim-widget"] });
  assert.equal(matches(widget, DEFAULT_FILTERS), true);
  const tool = repo({ type: "tool", topics: ["streambim-tool"] });
  assert.equal(matches(tool, DEFAULT_FILTERS), false);
  assert.equal(matches(tool, { ...DEFAULT_FILTERS, type: "tool" }), true);
  const api = repo({ owner: "streambim", name: "streambim-widget-api", fullName: "streambim/streambim-widget-api", url: "https://github.com/streambim/streambim-widget-api", type: "tool" });
  assert.equal(api.listing, "featured");
  assert.equal(matches(api, { ...DEFAULT_FILTERS, type: "tool" }), true);
});

test("shared filter URLs keep opt-in and category independent", () => {
  assert.deepEqual(readFilters(new URLSearchParams()), DEFAULT_FILTERS);
  const filters = readFilters(new URLSearchParams("type=all&untagged=1&q=demo&sort=name"));
  assert.equal(matches(repo(), filters), true);
  assert.equal(readFilters(new URLSearchParams("untagged=true&type=invalid")).includeUntagged, false);
  assert.equal(readFilters(new URLSearchParams("untagged=true&type=invalid")).type, "widget");
  assert.equal(matches(repo({ type: "tool" }), { ...filters, type: "widget" }), false);
});

test("untagged projects retain URL and contact validation", () => {
  assert.equal(repo({ url: "https://example.com/fake" }), null);
  const item = repo({ email: "not-an-email", website: "javascript:alert(1)", profileUrl: "https://example.com/impersonate" });
  assert.equal(item.email, null);
  assert.equal(item.website, null);
  assert.equal(item.profileUrl, "https://github.com/BIMViktor");
});
