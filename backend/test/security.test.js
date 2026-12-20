import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import express from "express";
import cookieParser from "cookie-parser";

import {
  configureTrustedProxy,
  getAuthCookieOptions,
  getClientOrigin,
  parseTrustedProxyHops,
} from "../src/config/securityConfig.js";
import { createApplicationSchema } from "../src/validators/applicationSchemas.js";
import authRoutes from "../src/routes/authRoutes.js";

test("production client origin requires HTTPS", () => {
  assert.equal(
    getClientOrigin("https://placement.example", true),
    "https://placement.example"
  );
  assert.throws(
    () => getClientOrigin("http://placement.example", true),
    /must use HTTPS/
  );
});

test("authentication cookies remain secure in production", () => {
  assert.deepEqual(
    getAuthCookieOptions("production", "https://placement.example"),
    {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
    }
  );

  assert.equal(
    getAuthCookieOptions("production", "http://localhost:5173").secure,
    true
  );
});

test("application job URLs allow only HTTP and HTTPS schemes", () => {
  const application = {
    companyName: "Example Corp",
    jobRole: "Engineer",
    jobType: "Internship",
  };

  assert.equal(
    createApplicationSchema.safeParse({
      ...application,
      jobUrl: "https://jobs.example/apply",
    }).success,
    true
  );
  assert.equal(
    createApplicationSchema.safeParse({
      ...application,
      jobUrl: "javascript:alert(1)",
    }).success,
    false
  );
});

test("proxy trust is disabled unless a valid hop count is configured", () => {
  const app = express();

  assert.equal(app.get("trust proxy"), false);
  assert.equal(parseTrustedProxyHops(undefined), undefined);
  assert.equal(configureTrustedProxy(app, undefined), undefined);
  assert.equal(app.get("trust proxy"), false);

  assert.equal(configureTrustedProxy(app, "2"), 2);
  assert.equal(app.get("trust proxy"), 2);

  for (const invalidValue of ["0", "-1", "1.5", "true", "11", ""]) {
    assert.throws(() => parseTrustedProxyHops(invalidValue), /integer from 1 to 10/);
  }
});

test("configured proxy hop count controls forwarded client IP resolution", async (t) => {
  const app = express();
  app.get("/ip", (req, res) => res.json({ ip: req.ip }));

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const url = `http://127.0.0.1:${server.address().port}/ip`;
  const headers = { "X-Forwarded-For": "198.51.100.24" };

  const directResponse = await fetch(url, { headers });
  assert.equal((await directResponse.json()).ip, "127.0.0.1");

  configureTrustedProxy(app, "1");
  const proxiedResponse = await fetch(url, { headers });
  assert.equal((await proxiedResponse.json()).ip, "198.51.100.24");
});

test("login limiter returns 429 without limiting registration or public auth routes", async (t) => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api/auth", authRoutes);

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api/auth`;

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await fetch(`${baseUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(response.status, 400);
  }

  const limitedResponse = await fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(limitedResponse.status, 429);
  assert.match((await limitedResponse.json()).message, /Too many login attempts/);

  const registrationResponse = await fetch(`${baseUrl}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(registrationResponse.status, 400);

  const protectedResponse = await fetch(`${baseUrl}/me`);
  assert.equal(protectedResponse.status, 401);

  const originalNodeEnv = process.env.NODE_ENV;
  const originalClientUrl = process.env.CLIENT_URL;
  process.env.NODE_ENV = "production";
  process.env.CLIENT_URL = "https://placement.example";

  let logoutResponse;
  try {
    logoutResponse = await fetch(`${baseUrl}/logout`, { method: "POST" });
  } finally {
    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalNodeEnv;
    }

    if (originalClientUrl === undefined) {
      delete process.env.CLIENT_URL;
    } else {
      process.env.CLIENT_URL = originalClientUrl;
    }
  }

  assert.equal(logoutResponse.status, 200);
  const clearedCookie = logoutResponse.headers.get("set-cookie") ?? "";
  assert.match(clearedCookie, /HttpOnly/i);
  assert.match(clearedCookie, /Secure/i);
  assert.match(clearedCookie, /SameSite=Lax/i);
  assert.match(clearedCookie, /Path=\//i);
});
