const GRAPHQL_URL = process.env.WORDPRESS_GRAPHQL_URL ?? 'http://localhost:8080/graphql';
const BRIDGE_URL = process.env.BRIDGE_URL;
const REVALIDATE = Number(process.env.REVALIDATE_SECONDS ?? 60);

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export async function fetchGraphQL<T>(
  query: string,
  variables: Record<string, unknown> = {},
  options: { revalidate?: number | false } = {},
): Promise<T> {
  const revalidate = options.revalidate ?? REVALIDATE;

  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    next: revalidate === false ? { revalidate: 0 } : { revalidate },
  });

  if (!response.ok) {
    throw new Error(`GraphQL HTTP ${response.status}`);
  }

  const json = (await response.json()) as GraphQLResponse<T>;

  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join(', '));
  }

  if (!json.data) {
    throw new Error('GraphQL response missing data');
  }

  return json.data;
}

export function getRevalidateSeconds(): number {
  return REVALIDATE;
}

export function getGraphQLEndpoint(): string {
  return GRAPHQL_URL;
}

export function getBridgeUrl(): string | undefined {
  return BRIDGE_URL;
}

/** Optional health probe via Go bridge unified feed. */
export async function checkBridgeHealth(): Promise<{ ok: boolean; message: string }> {
  if (!BRIDGE_URL) {
    return { ok: false, message: 'BRIDGE_URL not configured' };
  }

  try {
    const response = await fetch(`${BRIDGE_URL}/health`, { next: { revalidate: 0 } });
    if (!response.ok) {
      return { ok: false, message: `Bridge HTTP ${response.status}` };
    }
    const json = (await response.json()) as { status?: string };
    return { ok: json.status === 'ok', message: json.status ?? 'unknown' };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Bridge unavailable',
    };
  }
}
