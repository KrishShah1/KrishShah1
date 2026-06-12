"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [poolName, setPoolName] = useState("");
  const [joinId, setJoinId] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createPool(e: React.FormEvent) {
    e.preventDefault();
    if (!poolName.trim()) return;
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/pools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: poolName.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong.");
        return;
      }
      router.push(`/pool/${json.id}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  function joinPool(e: React.FormEvent) {
    e.preventDefault();
    const id = joinId.trim();
    if (!id) return;
    router.push(`/pool/${id}`);
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-2 text-3xl font-bold">World Cup 2026 Bracket Pool</h1>
      <p className="mb-8 text-gray-600">
        Predict the group stage, pick the best third-placed teams, fill out the knockout bracket, and share
        with your friends.
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <form onSubmit={createPool} className="rounded-lg border border-gray-200 p-4">
          <h2 className="mb-2 font-bold">Create a new pool</h2>
          <input
            value={poolName}
            onChange={(e) => setPoolName(e.target.value)}
            placeholder="e.g. Office Bracket Pool"
            className="mb-3 w-full rounded border border-gray-300 px-3 py-2"
          />
          <button
            type="submit"
            disabled={creating}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Pool"}
          </button>
        </form>

        <form onSubmit={joinPool} className="rounded-lg border border-gray-200 p-4">
          <h2 className="mb-2 font-bold">Join an existing pool</h2>
          <input
            value={joinId}
            onChange={(e) => setJoinId(e.target.value)}
            placeholder="Pool code (from a shared link)"
            className="mb-3 w-full rounded border border-gray-300 px-3 py-2"
          />
          <button type="submit" className="rounded bg-gray-800 px-4 py-2 text-white hover:bg-gray-900">
            Go to Pool
          </button>
        </form>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </main>
  );
}
