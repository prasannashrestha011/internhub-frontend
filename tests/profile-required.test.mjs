import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
const surfaces = [
    ["../src/components/Applications/StudentApplicationsList.tsx", "StudentApplicationsList", "applications"],
    ["../src/components/StudentProfile/UploadResume.tsx", "UploadResume", "your CV"],
];

function renderSurface(path, name, state) {
    const queries = [];
    const exports = {};
    runInNewContext(ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    }).outputText, {
        exports,
        require(module) {
            if (module === "react" || module === "react/jsx-runtime" || module === "axios") return require(module);
            if (module === "next/link") return { __esModule: true, default: "a" };
            if (module === "next/navigation") return {
                useRouter: () => ({}), usePathname: () => "/student/applications", useSearchParams: () => new URLSearchParams(),
            };
            if (module === "@tanstack/react-query") return {
                useQuery: (options) => { queries.push(options); return { isPending: true }; },
                useQueryClient: () => ({}),
            };
            if (module === "@/src/context/useStudentProfile") return { useStudentProfileStore: () => state };
            return new Proxy({}, { get: () => "div" });
        },
    });
    return { html: renderToStaticMarkup(createElement(exports[name])), queries };
}

for (const [path, name, section] of surfaces) {
    test(`${name}: missing profile shows a creation prompt instead of a pending query`, () => {
        const { html, queries } = renderSurface(path, name, { hasLoaded: true, profile: null, loadFailed: false });
        assert.match(html, new RegExp(`Create your profile to proceed with ${section}\\.`));
        assert.match(html, /href="\/student\/profile\/upsert"/);
        assert.doesNotMatch(html, /data-slot="skeleton"|Loading|Refreshing|Try again/);
        assert.equal(queries[0].enabled, false);
    });

    test(`${name}: profile failures offer retry instead of asking users to recreate a profile`, () => {
        const { html, queries } = renderSurface(path, name, { hasLoaded: true, profile: null, loadFailed: true });
        assert.match(html, /Unable to load your profile/);
        assert.match(html, /Try again/);
        assert.doesNotMatch(html, /Create profile/);
        assert.equal(queries[0].enabled, false);
    });

    test(`${name}: data loads only after the profile is available`, () => {
        assert.equal(renderSurface(path, name, { hasLoaded: false, profile: null }).queries[0].enabled, false);
        assert.equal(renderSurface(path, name, { hasLoaded: true, profile: { id: "student" } }).queries[0].enabled, true);
    });
}
