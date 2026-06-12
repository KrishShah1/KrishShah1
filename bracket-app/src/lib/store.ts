import { BracketData } from "./bracket";

export interface Pool {
  id: string;
  name: string;
  createdAt: number;
  entryIds: string[];
}

export interface Entry {
  id: string;
  poolId: string;
  name: string;
  data: BracketData;
  createdAt: number;
}

const hasKv = Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

// In-memory fallback store for local development (not persisted across restarts).
const memory = {
  pools: new Map<string, Pool>(),
  entries: new Map<string, Entry>(),
};

async function getKv() {
  const { kv } = await import("@vercel/kv");
  return kv;
}

export async function createPool(pool: Pool): Promise<void> {
  if (hasKv) {
    const kv = await getKv();
    await kv.set(`pool:${pool.id}`, pool);
  } else {
    memory.pools.set(pool.id, pool);
  }
}

export async function getPool(id: string): Promise<Pool | null> {
  if (hasKv) {
    const kv = await getKv();
    return (await kv.get<Pool>(`pool:${id}`)) ?? null;
  }
  return memory.pools.get(id) ?? null;
}

export async function savePool(pool: Pool): Promise<void> {
  if (hasKv) {
    const kv = await getKv();
    await kv.set(`pool:${pool.id}`, pool);
  } else {
    memory.pools.set(pool.id, pool);
  }
}

export async function createEntry(entry: Entry): Promise<void> {
  if (hasKv) {
    const kv = await getKv();
    await kv.set(`entry:${entry.id}`, entry);
  } else {
    memory.entries.set(entry.id, entry);
  }
}

export async function getEntry(id: string): Promise<Entry | null> {
  if (hasKv) {
    const kv = await getKv();
    return (await kv.get<Entry>(`entry:${id}`)) ?? null;
  }
  return memory.entries.get(id) ?? null;
}

export async function getEntries(ids: string[]): Promise<Entry[]> {
  const entries = await Promise.all(ids.map((id) => getEntry(id)));
  return entries.filter((e): e is Entry => e !== null);
}
