"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BracketData,
  champion,
  clearDownstream,
  emptyBracket,
  isComplete,
} from "@/lib/bracket";
import { GROUP_CODES, GroupCode } from "@/lib/teams";
import GroupRanker from "./GroupRanker";
import ThirdPlacePicker from "./ThirdPlacePicker";
import KnockoutBracket from "./KnockoutBracket";
import TeamBadge from "./TeamBadge";

const STEPS = ["Groups", "Best 3rd Place", "Knockout Bracket", "Submit"] as const;

export default function BracketEditor({ poolId }: { poolId: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<BracketData>(() => emptyBracket());
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateGroupOrder(group: GroupCode, newOrder: string[]) {
    setData((prev) => ({
      ...prev,
      groupOrder: { ...prev.groupOrder, [group]: newOrder },
      thirdPlaceOrder: [],
      winners: {},
    }));
  }

  function updateThirdPlaceOrder(order: string[]) {
    setData((prev) => ({ ...prev, thirdPlaceOrder: order, winners: {} }));
  }

  function pickWinner(matchId: string, team: string) {
    setData((prev) => {
      const winners = { ...prev.winners, [matchId]: team };
      clearDownstream(winners, matchId);
      return { ...prev, winners };
    });
  }

  async function submit() {
    setError(null);
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!isComplete(data)) {
      setError("Please complete the knockout bracket before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/pools/${poolId}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), data }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Something went wrong.");
        return;
      }
      router.push(`/pool/${poolId}/entry/${json.id}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(i)}
            className={`rounded-full px-3 py-1 text-sm ${
              step === i ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {i + 1}. {label}
          </button>
        ))}
      </div>

      {step === 0 && (
        <div>
          <p className="mb-4 text-sm text-gray-600">
            Drag teams into the order you think they&apos;ll finish in their group (1st = winner, 2nd = runner-up).
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GROUP_CODES.map((g) => (
              <GroupRanker
                key={g}
                group={g}
                order={data.groupOrder[g]}
                onChange={(order) => updateGroupOrder(g, order)}
              />
            ))}
          </div>
        </div>
      )}

      {step === 1 && <ThirdPlacePicker data={data} onChange={updateThirdPlaceOrder} />}

      {step === 2 && (
        data.thirdPlaceOrder.length === 8 ? (
          <KnockoutBracket data={data} onPick={pickWinner} />
        ) : (
          <p className="text-sm text-gray-600">
            Finish picking your 8 best third-placed teams first (step 2).
          </p>
        )
      )}

      {step === 3 && (
        <div className="space-y-4">
          {isComplete(data) ? (
            <p className="text-sm">
              Your champion pick: <TeamBadge code={champion(data)} className="font-bold" />
            </p>
          ) : (
            <p className="text-sm text-amber-600">Complete steps 1-3 before submitting.</p>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="name">
              Your name
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full max-w-xs rounded border border-gray-300 px-3 py-2"
              placeholder="e.g. Krish"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Bracket"}
          </button>
        </div>
      )}

      <div className="flex justify-between border-t border-gray-200 pt-4">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="rounded border border-gray-300 px-4 py-2 text-sm disabled:opacity-30"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
          disabled={step === STEPS.length - 1}
          className="rounded border border-gray-300 px-4 py-2 text-sm disabled:opacity-30"
        >
          Next
        </button>
      </div>
    </div>
  );
}
