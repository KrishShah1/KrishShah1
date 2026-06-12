import { teamName } from "@/lib/teams";

export default function TeamBadge({ code, className = "" }: { code: string | null; className?: string }) {
  if (!code) {
    return <span className={`text-gray-400 italic ${className}`}>TBD</span>;
  }
  return (
    <span className={className}>
      <span className="font-semibold">{code}</span>{" "}
      <span className="text-gray-500">{teamName(code)}</span>
    </span>
  );
}
