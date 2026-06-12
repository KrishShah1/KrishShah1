import { NextRequest, NextResponse } from "next/server";
import { getEntry } from "@/lib/store";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; entryId: string }> }
) {
  const { id, entryId } = await params;
  const entry = await getEntry(entryId);
  if (!entry || entry.poolId !== id) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }
  return NextResponse.json(entry);
}
