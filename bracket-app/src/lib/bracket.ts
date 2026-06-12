import { GROUP_CODES, GROUPS, GroupCode } from "./teams";

export type Source =
  | { type: "group"; group: GroupCode; place: 0 | 1 } // 0 = winner, 1 = runner-up
  | { type: "third"; index: number } // index into thirdPlaceOrder (0-7)
  | { type: "match"; matchId: string }; // winner of a previous match

export interface MatchDef {
  id: string;
  round: "R32" | "R16" | "QF" | "SF" | "F";
  label: string;
  a: Source;
  b: Source;
}

// Round of 32: 12 matches of group winner vs. a runner-up from another group,
// plus 4 matches among the 8 qualifying third-placed teams.
const R32_GROUP_PAIRS: [GroupCode, GroupCode][] = [
  ["A", "L"], ["B", "K"], ["C", "J"], ["D", "I"],
  ["E", "H"], ["F", "G"], ["G", "F"], ["H", "E"],
  ["I", "D"], ["J", "C"], ["K", "B"], ["L", "A"],
];

export const BRACKET: MatchDef[] = [];

// R32: 16 matches
for (let i = 0; i < 12; i++) {
  const [winnerGroup, runnerUpGroup] = R32_GROUP_PAIRS[i];
  BRACKET.push({
    id: `r32-${i + 1}`,
    round: "R32",
    label: `Winner Group ${winnerGroup} vs Runner-up Group ${runnerUpGroup}`,
    a: { type: "group", group: winnerGroup, place: 0 },
    b: { type: "group", group: runnerUpGroup, place: 1 },
  });
}
for (let i = 0; i < 4; i++) {
  BRACKET.push({
    id: `r32-${13 + i}`,
    round: "R32",
    label: `3rd Place Match ${i + 1}`,
    a: { type: "third", index: i * 2 },
    b: { type: "third", index: i * 2 + 1 },
  });
}

// R16: 8 matches
const roundOrder: { round: MatchDef["round"]; count: number; prefix: string; prevPrefix: string; prevCount: number }[] = [
  { round: "R16", count: 8, prefix: "r16", prevPrefix: "r32", prevCount: 16 },
  { round: "QF", count: 4, prefix: "qf", prevPrefix: "r16", prevCount: 8 },
  { round: "SF", count: 2, prefix: "sf", prevPrefix: "qf", prevCount: 4 },
  { round: "F", count: 1, prefix: "final", prevPrefix: "sf", prevCount: 2 },
];

const ROUND_LABELS: Record<MatchDef["round"], string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarter-final",
  SF: "Semi-final",
  F: "Final",
};

for (const { round, count, prefix, prevPrefix } of roundOrder) {
  for (let i = 0; i < count; i++) {
    BRACKET.push({
      id: `${prefix}-${i + 1}`,
      round,
      label: ROUND_LABELS[round],
      a: { type: "match", matchId: `${prevPrefix}-${2 * i + 1}` },
      b: { type: "match", matchId: `${prevPrefix}-${2 * i + 2}` },
    });
  }
}

export const MATCH_BY_ID: Record<string, MatchDef> = Object.fromEntries(
  BRACKET.map((m) => [m.id, m])
);

export const ROUNDS: MatchDef["round"][] = ["R32", "R16", "QF", "SF", "F"];

export function matchesForRound(round: MatchDef["round"]): MatchDef[] {
  return BRACKET.filter((m) => m.round === round);
}

// ---- Bracket data (a user's picks) ----

export interface BracketData {
  groupOrder: Record<GroupCode, string[]>; // 4 team codes, predicted finish order (1st..4th)
  thirdPlaceOrder: string[]; // 8 team codes chosen from the 12 third-placed teams, seeded order
  winners: Record<string, string>; // matchId -> winning team code
}

export function emptyBracket(): BracketData {
  const groupOrder = {} as Record<GroupCode, string[]>;
  for (const g of GROUP_CODES) {
    groupOrder[g] = [...GROUPS[g]];
  }
  return {
    groupOrder,
    thirdPlaceOrder: [],
    winners: {},
  };
}

// Resolve the team code occupying a given source, or null if not yet determined.
export function resolveSource(source: Source, data: BracketData): string | null {
  switch (source.type) {
    case "group":
      return data.groupOrder[source.group]?.[source.place] ?? null;
    case "third":
      return data.thirdPlaceOrder[source.index] ?? null;
    case "match":
      return data.winners[source.matchId] ?? null;
  }
}

export function resolveMatch(matchId: string, data: BracketData): { a: string | null; b: string | null } {
  const match = MATCH_BY_ID[matchId];
  return {
    a: resolveSource(match.a, data),
    b: resolveSource(match.b, data),
  };
}

// All 12 group third-placed teams, in group-letter order.
export function thirdPlaceCandidates(data: BracketData): string[] {
  return GROUP_CODES.map((g) => data.groupOrder[g]?.[2]).filter((t): t is string => Boolean(t));
}

export function champion(data: BracketData): string | null {
  return data.winners["final-1"] ?? null;
}

// Reverse dependency map: matchId -> matches whose source is "winner of matchId".
const DEPENDENTS: Record<string, string[]> = {};
for (const m of BRACKET) {
  for (const src of [m.a, m.b]) {
    if (src.type === "match") {
      (DEPENDENTS[src.matchId] ??= []).push(m.id);
    }
  }
}

// Mutates `winners`, removing any picks that depended (directly or transitively)
// on the outcome of `matchId`.
export function clearDownstream(winners: Record<string, string>, matchId: string): void {
  const queue = [...(DEPENDENTS[matchId] ?? [])];
  while (queue.length) {
    const id = queue.shift()!;
    if (winners[id]) {
      delete winners[id];
      queue.push(...(DEPENDENTS[id] ?? []));
    }
  }
}

export function isComplete(data: BracketData): boolean {
  if (data.thirdPlaceOrder.length !== 8) return false;
  for (const m of BRACKET) {
    if (!data.winners[m.id]) return false;
  }
  return true;
}
