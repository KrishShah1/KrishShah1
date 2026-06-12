"use client";

import { GroupCode } from "@/lib/teams";
import TeamBadge from "./TeamBadge";

const PLACE_LABELS = ["1st (Group Winner)", "2nd (Runner-up)", "3rd", "4th"];

export default function GroupRanker({
  group,
  order,
  onChange,
}: {
  group: GroupCode;
  order: string[];
  onChange: (newOrder: string[]) => void;
}) {
  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <h3 className="mb-2 font-bold">Group {group}</h3>
      <ol className="space-y-1">
        {order.map((team, i) => (
          <li key={team} className="flex items-center justify-between gap-2 rounded bg-gray-50 px-2 py-1">
            <span className="text-sm">
              <span className="mr-2 text-xs text-gray-400">{PLACE_LABELS[i]}</span>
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
                disabled={i === order.length - 1}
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
  );
}
