import { createHmac, timingSafeEqual } from "node:crypto";

type AccessGrantCookiePayload = {
  u: string;
  e: string;
};

export const ACCESS_GRANT_COOKIE_NAME = "math_access_grant";

const ACCESS_COOKIE_SECRET =
  process.env.ACCESS_COOKIE_SECRET ??
  process.env.AUTH_SECRET ??
  "dev-secret-change-in-production";

function sign(payloadBase64: string) {
  return createHmac("sha256", ACCESS_COOKIE_SECRET)
    .update(payloadBase64)
    .digest("hex");
}

function safeCompare(a: string, b: string) {
  const aBuffer = Buffer.from(a, "utf8");
  const bBuffer = Buffer.from(b, "utf8");

  if (aBuffer.length !== bBuffer.length) {
    return false;
  }

  return timingSafeEqual(aBuffer, bBuffer);
}

export function createAccessGrantCookieValue(userId: string, expiresAt: string) {
  const payload: AccessGrantCookiePayload = {
    u: userId,
    e: expiresAt,
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );

  const signature = sign(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export function readAccessGrantCookie(value: string | undefined | null) {
  if (!value) {
    return null;
  }

  const [payloadBase64, signature] = value.split(".");

  if (!payloadBase64 || !signature) {
    return null;
  }

  const expectedSignature = sign(payloadBase64);

  if (!safeCompare(signature, expectedSignature)) {
    return null;
  }

  try {
    const payloadString = Buffer.from(payloadBase64, "base64url").toString(
      "utf8",
    );
    const payload = JSON.parse(payloadString) as AccessGrantCookiePayload;

    if (!payload.u || !payload.e) {
      return null;
    }

    const expiryTime = new Date(payload.e).getTime();

    if (Number.isNaN(expiryTime) || expiryTime <= Date.now()) {
      return null;
    }

    return {
      userId: payload.u,
      expiresAt: payload.e,
    };
  } catch {
    return null;
  }
}
