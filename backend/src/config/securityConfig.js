export const getClientOrigin = (clientUrl, isProduction) => {
  let clientOrigin;

  try {
    clientOrigin = clientUrl
      ? new URL(clientUrl).origin
      : isProduction
        ? null
        : "http://localhost:5173";
  } catch {
    throw new Error("CLIENT_URL must be a valid URL.");
  }

  if (!clientOrigin) {
    throw new Error("CLIENT_URL must be configured in production.");
  }

  if (isProduction && new URL(clientOrigin).protocol !== "https:") {
    throw new Error("CLIENT_URL must use HTTPS in production.");
  }

  return clientOrigin;
};

export const parseTrustedProxyHops = (value) => {
  if (value === undefined) {
    return undefined;
  }

  if (!/^[1-9]\d*$/.test(value)) {
    throw new Error("TRUST_PROXY_HOPS must be an integer from 1 to 10.");
  }

  const hops = Number(value);

  if (!Number.isSafeInteger(hops) || hops > 10) {
    throw new Error("TRUST_PROXY_HOPS must be an integer from 1 to 10.");
  }

  return hops;
};

export const configureTrustedProxy = (app, value) => {
  const hops = parseTrustedProxyHops(value);

  if (hops !== undefined) {
    app.set("trust proxy", hops);
  }

  return hops;
};

export const getAuthCookieOptions = (
  nodeEnv = process.env.NODE_ENV,
  clientUrl = process.env.CLIENT_URL
) => ({
  httpOnly: true,
  secure:
    nodeEnv === "production" ||
    /^https:\/\//i.test(clientUrl ?? ""),
  sameSite: "lax",
  path: "/",
});
