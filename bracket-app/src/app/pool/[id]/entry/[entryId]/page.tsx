"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { BracketData, champion } from "@/lib/bracket";
import { GROUP_CODES } from "@/lib/teams";
import TeamBadge from "@/components/TeamBadge";
import KnockoutBracket from "@/components/KnockoutBracket";

interface EntryResponse {
  id: string;
  name: string;
  data: BracketData;
}

const PLACE_LABELS = ["1st", "2nd", "3rd", "4th"];

export default function EntryPage() {
  const params = useParams<{ id: string; entryId: string }>();
  const [entry, setEntry] = useState<EntryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/pools/${params.id}/entries/${params.entryId}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Entry not found");
          return;
        }
        setEntry(json);
      })
      .catch(() => setError("Something went wrong."));
  }, [params.id, params.entryId]);

  if (error) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <p className="text-red-600">{error}</p>
        <Link href={`/pool/${params.id}`} className="text-blue-600 underline">
          Back to pool
        </Link>
      </main>
    );
  }

  if (!entry) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <Link href={`/pool/${params.id}`} className="mb-4 inline-block text-blue-600 underline">
        &larr; Back to pool
      </Link>
      <h1 className="mb-1 text-2xl font-bold">{entry.name}&apos;s Bracket</h1>
      <p className="mb-6 text-lg">
        Champion pick: <TeamBadge code={champion(entry.data)} className="font-bold" />
      </p>

      <h2 className="mb-2 font-bold">Group Stage Predictions</h2>
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GROUP_CODES.map((g) => (
          <div key={g} className="rounded-lg border border-gray-200 p-4">
            <h3 className="mb-2 font-bold">Group {g}</h3>
            <ol className="space-y-1 text-sm">
              {entry.data.groupOrder[g].map((team, i) => (
                <li key={team}>
                  <span className="mr-2 text-xs text-gray-400">{PLACE_LABELS[i]}</span>
                  <TeamBadge code={team} />
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>

      <h2 className="mb-2 font-bold">Best Third-Placed Teams</h2>
      <ol className="mb-8 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2 md:grid-cols-4">
        {entry.data.thirdPlaceOrder.map((team, i) => (
          <li key={team} className="rounded bg-gray-50 px-2 py-1">
            <span className="mr-2 text-xs text-gray-400">T{i + 1}</span>
            <TeamBadge code={team} />
          </li>
        ))}
      </ol>

      <h2 className="mb-2 font-bold">Knockout Bracket</h2>
      <KnockoutBracket data={entry.data} readOnly />
    </main>
  );
}
