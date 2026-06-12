import { NextRequest, NextResponse } from "next/server";
import { getEntries, getPool } from "@/lib/store";
import { champion } from "@/lib/bracket";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const pool = await getPool(id);
  if (!pool) {
    return NextResponse.json({ error: "Pool not found" }, { status: 404 });
  }

  const entries = await getEntries(pool.entryIds);

  return NextResponse.json({
    pool: { id: pool.id, name: pool.name, createdAt: pool.createdAt },
    entries: entries
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((e) => ({
        id: e.id,
        name: e.name,
        createdAt: e.createdAt,
        champion: champion(e.data),
      })),
  });
}
