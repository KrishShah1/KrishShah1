import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { createPool, Pool } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
  if (!name) {
    return NextResponse.json({ error: "Pool name is required" }, { status: 400 });
  }

  const pool: Pool = {
    id: nanoid(8),
    name,
    createdAt: Date.now(),
    entryIds: [],
  };
  await createPool(pool);

  return NextResponse.json(pool);
}
