import { test } from "node:test";
import assert from "node:assert/strict";
import { createWidgetFactory } from "../src/widget.ts";
import type { Config } from "../src/types.ts";
import type { Space } from "../src/mood.ts";

const theme = { fg: (_c: string, s: string) => s, bold: (s: string) => s, getThinkingBorderColor: () => (s: string) => s };

const config = (over: Partial<Config> = {}) =>
  ({ enabled: true, debug: false, size: 8, readingSpeed: 1000, hideBelow: 40, compact: false, sleepAfterMs: 0, emotes: [], terminals: [], theme: {}, ...over }) as Config;

const widget = (cfg: Config, frame: any, space: Space | null = null) =>
  createWidgetFactory({
    animator: { setTui() {}, getRenderedFrame: () => frame, currentState: "idle" } as any,
    config: cfg,
    pi: { getThinkingLevel: () => "high" } as any,
    getCtxRef: () => ({ model: { name: "Savant", reasoning: false }, getContextUsage: () => null, sessionManager: { getEntries: () => [] } }),
    getCurrentEmoteSet: () => "samantha",
    getSpace: () => space,
  })({}, theme);

const space: Space = {
  mood: { text: "warm", fresh: true, face: "" },
  wall: null,
  reflecting: null,
  note: null,
  board: { sixel: "\x1bPq", width: 400, height: 200, key: "a.jpg:400x200" },
};

test("compact keeps the info rows and drops the portrait block", () => {
  const frame = { kind: "text", lines: ["PORTRAIT-A", "PORTRAIT-B"] };

  const normal = widget(config(), frame, space).render(120);
  assert.ok(normal.join("\n").includes("PORTRAIT-A"));
  assert.ok(normal.some((l) => l.startsWith("─"))); // the portrait block's border

  const compact = widget(config({ compact: true }), frame, space).render(120);
  assert.ok(compact.length > 0);
  assert.ok(!compact.join("\n").includes("PORTRAIT-A"));
  assert.ok(!compact.some((l) => l.startsWith("─")));
  assert.ok(compact.join("\n").includes("feeling warm")); // her words stay
});

test("compact still hides entirely in a terminal narrower than hideBelow", () => {
  assert.deepEqual(widget(config({ compact: true }), { kind: "text", lines: ["A"] }).render(30), []);
});
