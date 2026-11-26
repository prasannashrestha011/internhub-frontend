import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = ts.transpileModule(
    readFileSync(new URL("../next.config.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;

test("Vercel handles packaging while local and Docker builds stay standalone", () => {
    for (const [env, expected] of [[{ VERCEL: "1" }, undefined], [{}, "standalone"], [{ VERCEL: "0" }, "standalone"]]) {
        const exports = {};
        runInNewContext(source, { exports, process: { env } });
        assert.equal(exports.default.output, expected);
    }
});
