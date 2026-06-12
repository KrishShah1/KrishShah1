"use client";

import { useParams } from "next/navigation";
import BracketEditor from "@/components/BracketEditor";

export default function NewBracketPage() {
  const params = useParams<{ id: string }>();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">Build Your Bracket</h1>
      <BracketEditor poolId={params.id} />
    </main>
  );
}
