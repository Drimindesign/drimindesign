import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { test } from "node:test";
import ts from "typescript";

function load(file, imports, globals = {}) {
  const compiledModule = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(source, { module: compiledModule, exports: compiledModule.exports, require: (name) => {
    if (!(name in imports)) throw new Error(`Unexpected runtime dependency: ${name}`);
    return imports[name];
  }, ...globals });
  return compiledModule.exports;
}

test("capability hints never create a spare GPU context and reuse a stable snapshot", () => {
  const api = load("../src/lib/device/capabilities.ts", {
    react: {}, "@/lib/motion/after-intro": {},
  }, {
    navigator: { hardwareConcurrency: 8, deviceMemory: 8 },
    matchMedia: () => ({ matches: false }),
    WebGL2RenderingContext: class {},
    document: { createElement() { throw new Error("A capability check must not initialize a GPU"); } },
  });
  const first = api.readCapabilities();
  assert.equal(first.tier, "high");
  assert.equal(first.webgl, "webgl");
  assert.equal(api.readCapabilities(), first);
  api.reportGraphicsContext({ getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => "SwiftShader" });
  assert.equal(api.readCapabilities().tier, "low");
});
