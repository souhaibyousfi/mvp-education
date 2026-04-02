type D1ApiError = {
  code: number;
  message: string;
};

type D1QueryEnvelope<T> = {
  success: boolean;
  errors?: D1ApiError[];
  result?: Array<{
    success: boolean;
    results?: T[];
  }>;
};

const CLOUDFLARE_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID;
const CLOUDFLARE_D1_DATABASE_ID = process.env.CLOUDFLARE_D1_DATABASE_ID;
const CLOUDFLARE_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN;

export const isD1Configured =
  Boolean(CLOUDFLARE_ACCOUNT_ID) &&
  Boolean(CLOUDFLARE_D1_DATABASE_ID) &&
  Boolean(CLOUDFLARE_API_TOKEN);

function getD1Endpoint() {
  if (!isD1Configured) {
    throw new Error("Cloudflare D1 configuration is missing.");
  }

  return `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${CLOUDFLARE_D1_DATABASE_ID}/query`;
}

export async function d1Query<T extends Record<string, unknown>>(
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const response = await fetch(getD1Endpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
    },
    body: JSON.stringify({ sql, params }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`D1 request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as D1QueryEnvelope<T>;

  if (!payload.success || (payload.errors && payload.errors.length > 0)) {
    const firstError = payload.errors?.[0]?.message ?? "Unknown D1 error.";
    throw new Error(firstError);
  }

  return payload.result?.[0]?.results ?? [];
}

export async function d1Execute(sql: string, params: unknown[] = []) {
  await d1Query(sql, params);
}
