"use client";

import { BracketData, thirdPlaceCandidates } from "@/lib/bracket";
import { GROUP_CODES } from "@/lib/teams";
import TeamBadge from "./TeamBadge";

export default function ThirdPlacePicker({
  data,
  onChange,
}: {
  data: BracketData;
  onChange: (thirdPlaceOrder: string[]) => void;
}) {
  const candidates = thirdPlaceCandidates(data);
  const selected = data.thirdPlaceOrder;

  function toggle(team: string) {
    if (selected.includes(team)) {
      onChange(selected.filter((t) => t !== team));
    } else if (selected.length < 8) {
      onChange([...selected, team]);
    }
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= selected.length) return;
    const next = [...selected];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm text-gray-600">
          Pick the 8 third-placed teams that advance to the Round of 32 ({selected.length}/8 selected).
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
          {candidates.map((team, i) => {
            const isSelected = selected.includes(team);
            return (
              <button
                key={team}
                type="button"
                onClick={() => toggle(team)}
                disabled={!isSelected && selected.length >= 8}
                className={`rounded border px-3 py-2 text-left text-sm transition ${
                  isSelected
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 bg-white hover:border-gray-400 disabled:opacity-40"
                }`}
              >
                <span className="mr-2 text-xs text-gray-400">Group {GROUP_CODES[i]} 3rd</span>
                <TeamBadge code={team} />
              </button>
            );
          })}
        </div>
      </div>

      {selected.length === 8 && (
        <div>
          <p className="mb-2 text-sm text-gray-600">
            Seed the qualifiers (this determines who they play in the Round of 32 &mdash; T1 plays T2, T3 plays T4, etc.)
          </p>
          <ol className="space-y-1">
            {selected.map((team, i) => (
              <li key={team} className="flex items-center justify-between gap-2 rounded bg-gray-50 px-2 py-1">
                <span className="text-sm">
                  <span className="mr-2 text-xs text-gray-400">T{i + 1}</span>
                  <TeamBadge code={team} />
                </span>
                <span className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                    className="rounded border border-gray-300 px-2 py-0.5 text-xs disabled:opacity-30"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={i === selected.length - 1}
                    onClick={() => move(i, 1)}
                    className="rounded border border-gray-300 px-2 py-0.5 text-xs disabled:opacity-30"
                  >
                    ▼
                  </button>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
