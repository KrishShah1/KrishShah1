"use client";

import { BracketData, matchesForRound, resolveMatch, ROUNDS } from "@/lib/bracket";
import TeamBadge from "./TeamBadge";

const ROUND_TITLES: Record<string, string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarter-finals",
  SF: "Semi-finals",
  F: "Final",
};

export default function KnockoutBracket({
  data,
  onPick,
  readOnly = false,
}: {
  data: BracketData;
  onPick?: (matchId: string, team: string) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-8">
      {ROUNDS.map((round) => (
        <div key={round}>
          <h3 className="mb-2 font-bold">{ROUND_TITLES[round]}</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {matchesForRound(round).map((match) => {
              const { a, b } = resolveMatch(match.id, data);
              const winner = data.winners[match.id];
              return (
                <div key={match.id} className="rounded-lg border border-gray-200 p-2">
                  {([a, b] as const).map((team, i) => {
                    const isWinner = team && winner === team;
                    const clickable = !readOnly && team && onPick;
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={!clickable}
                        onClick={() => team && onPick?.(match.id, team)}
                        className={`block w-full rounded px-2 py-1 text-left text-sm transition ${
                          isWinner ? "bg-green-100 font-semibold" : "bg-gray-50"
                        } ${clickable ? "hover:bg-blue-50 cursor-pointer" : ""}`}
                      >
                        <TeamBadge code={team} />
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
