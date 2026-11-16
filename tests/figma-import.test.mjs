import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import ts from "typescript";
import { figmaStyle } from "../src/lib/figma-style.ts";
import { demoTabs } from "../src/lib/demo-tabs.ts";

const manifest = JSON.parse(fs.readFileSync(new URL("../src/data/figma-manifest.json", import.meta.url), "utf8"));
const report = JSON.parse(fs.readFileSync(new URL("../src/data/figma-import.json", import.meta.url), "utf8"));

test("every Figma screen and primary tab has a real imported component", () => {
  assert.equal(report.missing.length, 0);
  assert.equal(report.imported.length, manifest.length);
  for (const screen of [...manifest, ...demoTabs]) {
    assert.ok(report.imported.includes(screen.id), screen.id);
    const file = new URL(`../src/generated/figma/screen-${screen.id.replace(":", "-")}.tsx`, import.meta.url);
    const code = fs.readFileSync(file, "utf8");
    assert.ok(code.includes("export default function"), screen.id);
    assert.ok(!code.includes("www.figma.com/api/mcp/asset/"), screen.id);
  }
});

test("all imported utility styles are supported, including chat bubble corners", () => {
  for (const { id } of manifest) {
    const file = new URL(`../src/generated/figma/screen-${id.replace(":", "-")}.tsx`, import.meta.url);
    const source = ts.createSourceFile(file.pathname, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    function visit(node) {
      if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && /bg-|content-stretch|text-\[|font-\[|absolute |relative /.test(node.text)) {
        for (const token of node.text.split(/\s+/).filter(Boolean)) assert.doesNotThrow(() => figmaStyle(token), `${id}: ${token}`);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});
