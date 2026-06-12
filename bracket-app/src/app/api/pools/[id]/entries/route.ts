import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { createEntry, Entry, getPool, savePool } from "@/lib/store";
import { BracketData, isComplete } from "@/lib/bracket";
import { GROUP_CODES, GROUPS } from "@/lib/teams";

function isValidBracketData(data: unknown): data is BracketData {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;

  const groupOrder = d.groupOrder as Record<string, unknown> | undefined;
  if (!groupOrder) return false;
  for (const g of GROUP_CODES) {
    const order = groupOrder[g];
    if (!Array.isArray(order) || order.length !== 4) return false;
    const sortedOrder = [...order].sort();
    const sortedExpected = [...GROUPS[g]].sort();
    if (JSON.stringify(sortedOrder) !== JSON.stringify(sortedExpected)) return false;
  }

  if (!Array.isArray(d.thirdPlaceOrder)) return false;
  if (!d.winners || typeof d.winners !== "object") return false;

  return true;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const pool = await getPool(id);
  if (!pool) {
    return NextResponse.json({ error: "Pool not found" }, { status: 404 });
  }

  const body = await req.json();
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 40) : "";
  if (!name) {
    return NextResponse.json({ error: "Your name is required" }, { status: 400 });
  }
  if (!isValidBracketData(body.data)) {
    return NextResponse.json({ error: "Invalid bracket data" }, { status: 400 });
  }
  if (!isComplete(body.data)) {
    return NextResponse.json({ error: "Bracket is incomplete" }, { status: 400 });
  }

  const entry: Entry = {
    id: nanoid(8),
    poolId: pool.id,
    name,
    data: body.data,
    createdAt: Date.now(),
  };
  await createEntry(entry);

  pool.entryIds.push(entry.id);
  await savePool(pool);

  return NextResponse.json({ id: entry.id });
}
