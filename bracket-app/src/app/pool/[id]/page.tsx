"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import TeamBadge from "@/components/TeamBadge";

interface PoolEntry {
  id: string;
  name: string;
  createdAt: number;
  champion: string | null;
}

interface PoolResponse {
  pool: { id: string; name: string; createdAt: number };
  entries: PoolEntry[];
}

export default function PoolPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<PoolResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/pools/${params.id}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Pool not found");
          return;
        }
        setData(json);
      })
      .catch(() => setError("Something went wrong."));
  }, [params.id]);

  if (error) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-red-600">{error}</p>
        <Link href="/" className="text-blue-600 underline">
          Back home
        </Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-1 text-3xl font-bold">{data.pool.name}</h1>
      <p className="mb-6 text-sm text-gray-600">
        Share this link with friends:{" "}
        <code className="rounded bg-gray-100 px-1 py-0.5" suppressHydrationWarning>
          {typeof window !== "undefined" ? window.location.href : ""}
        </code>
      </p>

      <Link
        href={`/pool/${params.id}/new`}
        className="mb-6 inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        Fill out a bracket
      </Link>

      <h2 className="mb-2 font-bold">Submitted brackets ({data.entries.length})</h2>
      {data.entries.length === 0 ? (
        <p className="text-sm text-gray-600">No brackets submitted yet. Be the first!</p>
      ) : (
        <ul className="space-y-2">
          {data.entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between rounded border border-gray-200 px-4 py-2">
              <div>
                <p className="font-medium">{entry.name}</p>
                <p className="text-sm text-gray-600">
                  Champion pick: <TeamBadge code={entry.champion} />
                </p>
              </div>
              <Link href={`/pool/${params.id}/entry/${entry.id}`} className="text-blue-600 underline">
                View bracket
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
