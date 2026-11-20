import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const { NextRequest } = require("next/server");
const sessionSchema = {};
runInNewContext(ts.transpileModule(
    readFileSync(new URL("../src/schemas/session.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText, { exports: sessionSchema, require });
const source = ts.transpileModule(
    readFileSync(new URL("../src/lib/auth.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText;
const user = {
    id: "00000000-0000-4000-8000-000000000001",
    email: "student@example.com",
    full_name: "Student",
    role: "student",
};

// Exercise the real helper with Next's request APIs supplied by the test.
function auth({ token = "signed-token", status = 200, body = { success: true, data: user }, offline = false } = {}) {
    const requests = [];
    const exports = {};
    runInNewContext(source, {
        exports,
        require(name) {
            if (name === "../schemas/session") return sessionSchema;
            if (name === "server-only") return {};
            if (name === "react") return { cache: (fn) => fn };
            if (name === "next/headers") return { cookies: async () => ({ get: () => token ? { value: token } : undefined }) };
            if (name === "next/navigation") return {
                redirect: (path) => { throw new Error(`REDIRECT:${path}`); },
                notFound: () => { throw new Error("NOT_FOUND"); },
            };
            return require(name);
        },
        process: { env: { API_INTERNAL_URL: "http://api:8080/api/v1" } },
        AbortSignal,
        fetch: async (url, options) => {
            requests.push({ url, options });
            if (offline) throw new Error("API unavailable");
            return Response.json(body, { status });
        },
    });
    return { requireUser: exports.requireUser, requests };
}

test("missing cookies redirect to login without contacting Go", async () => {
    const session = auth({ token: "" });
    await assert.rejects(session.requireUser("student"), /REDIRECT:\/login/);
    assert.equal(session.requests.length, 0);
});

test("all workspace roles require a validated Go session", async () => {
    for (const role of ["student", "employer", "admin"]) {
        const session = auth({ body: { success: true, data: { ...user, role } } });
        assert.equal((await session.requireUser(role)).role, role);
        const { url, options } = session.requests[0];
        assert.equal(url, "http://api:8080/api/v1/auth/me");
        assert.equal(options.headers.Authorization, "Bearer signed-token");
        assert.equal(options.cache, "no-store");
    }
});

test("expired or invalid tokens redirect to login", async () => {
    await assert.rejects(auth({ status: 401 }).requireUser("student"), /REDIRECT:\/login/);
});

test("every cross-workspace role combination is denied", async () => {
    for (const actual of ["student", "employer", "admin"]) {
        for (const required of ["student", "employer", "admin"]) {
            if (actual === required) continue;
            const session = auth({ body: { success: true, data: { ...user, role: actual } } });
            await assert.rejects(session.requireUser(required), /NOT_FOUND/);
        }
    }
    await assert.rejects(auth({ status: 403 }).requireUser("student"), /NOT_FOUND/);
});

test("backend failures and malformed responses never grant access", async () => {
    await assert.rejects(auth({ offline: true }).requireUser("student"), /API unavailable/);
    await assert.rejects(auth({ status: 500 }).requireUser("student"), /Unable to verify/);
    for (const body of [{ success: false, data: user }, { success: true, data: null }, { success: true, data: { ...user, role: "unknown" } }]) {
        await assert.rejects(auth({ body }).requireUser("student"));
    }
});

const middlewareSource = ts.transpileModule(
    readFileSync(new URL("../middleware.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText;

function middlewareSession({ token = "spoofed-cookie", status = 200, body = { success: true, data: user }, failure } = {}) {
    const requests = [];
    const exports = {};
    runInNewContext(middlewareSource, {
        exports,
        require: (name) => name === "./src/schemas/session" ? sessionSchema : require(name),
        process: { env: { API_INTERNAL_URL: "http://api:8080/api/v1" } },
        URL,
        AbortSignal,
        fetch: async (url, options) => {
            requests.push({ url, options });
            if (failure) throw failure;
            return Response.json(body, { status });
        },
    });
    return {
        requests,
        run: (path = "/student/dashboard") => exports.middleware(new NextRequest(`http://localhost:3000${path}`, {
            headers: token ? { cookie: `access_token=${token}` } : {},
        })),
    };
}

test("middleware leaves public pages accessible without calling Go", async () => {
    const session = middlewareSession();
    for (const path of ["/", "/login", "/register", "/internships", "/internships/example"]) {
        assert.equal((await session.run(path)).headers.get("x-middleware-next"), "1");
    }
    assert.equal(session.requests.length, 0);
});

test("middleware redirects missing cookies without calling Go", async () => {
    const session = middlewareSession({ token: "" });
    const response = await session.run();
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), "http://localhost:3000/login");
    assert.equal(session.requests.length, 0);
});

test("middleware blocks spoofed or expired cookies on every protected route", async () => {
    for (const status of [401, 403]) {
        const session = middlewareSession({ status });
        for (const path of ["/dashboard", "/profile", "/student/profile", "/recruiter/dashboard", "/admin/users", "/company", "/jobs", "/applications"]) {
            const response = await session.run(path);
            assert.equal(response.status, 307);
            assert.equal(response.headers.get("location"), "http://localhost:3000/login");
        }
        assert.equal(session.requests.length, 8);
    }
});

test("middleware allows a cookie only after Go confirms a valid session", async () => {
    const session = middlewareSession({ token: "signed-token" });
    const response = await session.run();
    assert.equal(response.headers.get("x-middleware-next"), "1");
    const { url, options } = session.requests[0];
    assert.equal(url, "http://api:8080/api/v1/auth/me");
    assert.equal(options.headers.Authorization, "Bearer signed-token");
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert.ok(options.signal instanceof AbortSignal);
});

test("middleware fails closed when Go fails, times out, or returns an invalid session", async () => {
    for (const options of [
        { status: 500 },
        { status: 302 },
        { failure: new Error("API unavailable") },
        { failure: new DOMException("Timed out", "TimeoutError") },
        { body: null },
        { body: { success: false, data: user } },
        { body: { success: true, data: { ...user, role: "unknown" } } },
    ]) {
        const response = await middlewareSession(options).run();
        assert.equal(response.status, 503);
        assert.equal(response.headers.get("x-middleware-next"), null);
        assert.equal(response.headers.get("Cache-Control"), "no-store");
    }
});
