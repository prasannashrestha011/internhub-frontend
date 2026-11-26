import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const exports = {};
runInNewContext(ts.transpileModule(
    readFileSync(new URL("../src/utils/profileStrength.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText, { exports });
const { calculateProfileStrength } = exports;
const fullProfile = {
    full_name: "Student", phone: "9800000000", location: "Kathmandu", bio: "Computing student",
    profile_picture: "https://example.com/photo.jpg", college_name: "College", degree: "BCA",
    faculty_or_major: "Computing", current_semester: "6", graduation_year: 2027,
    linkedin_url: "https://linkedin.com/in/student", github_url: "https://github.com/student",
    portfolio_url: "https://example.com",
};

test("empty and missing profiles have zero strength, even with a CV", () => {
    assert.equal(calculateProfileStrength(null, true), 0);
    assert.equal(calculateProfileStrength({}, false), 0);
    assert.equal(calculateProfileStrength({ full_name: " \t\n", bio: " " }, false), 0);
});

test("all 14 factors contribute equally, including the CV", () => {
    assert.equal(calculateProfileStrength(fullProfile, true), 100);
    assert.equal(calculateProfileStrength(fullProfile, false), 93);
    assert.equal(calculateProfileStrength({ full_name: "Student" }, false), 7);
    assert.equal(calculateProfileStrength({ full_name: "Student" }, true), 14);
    for (const field of Object.keys(fullProfile)) {
        assert.equal(calculateProfileStrength({ ...fullProfile, [field]: undefined }, true), 93, field);
    }
});

test("invalid graduation years do not increase strength", () => {
    for (const graduation_year of [0, -1, 2027.5, NaN, Infinity, 10000]) {
        assert.equal(calculateProfileStrength({ ...fullProfile, graduation_year }, true), 93);
    }
});
