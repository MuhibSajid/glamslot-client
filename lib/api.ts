const API_URL = process.env.NEXT_PUBLIC_API_URL;
const AUTH_URL = process.env.NEXT_PUBLIC_AUTH_URL;

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  pagination?: { page: number; limit: number; total: number; pages: number };
};

let cached: { token: string; at: number } | null = null;
const TOKEN_TTL = 4 * 60 * 1000;

async function getToken(force = false): Promise<string | null> {
  if (!force && cached && Date.now() - cached.at < TOKEN_TTL) {
    return cached.token;
  }
  try {
    const res = await fetch(`${AUTH_URL}/api/auth/token`, {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    cached = { token: data.token, at: Date.now() };
    return data.token;
  } catch {
    return null;
  }
}

export function clearToken() {
  cached = null;
}

type Options = Omit<RequestInit, "body"> & {
  auth?: boolean;
  body?: unknown;
};

export async function api<T = unknown>(
  path: string,
  { auth = false, body, headers, ...rest }: Options = {}
): Promise<ApiResponse<T>> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const send = async (token: string | null) =>
    fetch(`${API_URL}${path}`, {
      ...rest,
      headers: {
        ...(isForm || body === undefined
          ? {}
          : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body:
        body === undefined
          ? undefined
          : isForm
          ? (body as FormData)
          : JSON.stringify(body),
    });

  let token = auth ? await getToken() : null;
  let res = await send(token);

  if (auth && res.status === 401) {
    token = await getToken(true);
    res = await send(token);
  }

  let json: ApiResponse<T> | null = null;
  try {
    json = await res.json();
  } catch {
    // response had no JSON body
  }

  if (!res.ok || !json?.success) {
    throw new Error(json?.message || "Something went wrong. Please try again.");
  }
  return json;
}