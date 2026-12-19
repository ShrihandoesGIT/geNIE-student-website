import { BookOpen, GraduationCap, MessagesSquare, Search, Users } from "lucide-react";

const NODES = [
  { icon: Users, x: 16, y: 22 },
  { icon: BookOpen, x: 84, y: 18 },
  { icon: Search, x: 12, y: 76 },
  { icon: MessagesSquare, x: 86, y: 74 },
];

/** Abstract picture of students linking up. Deliberately shows no people or profiles. */
export function ConnectionsArt() {
  return (
    <div aria-hidden className="relative mx-auto aspect-[4/3] w-full max-w-sm">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {NODES.map((node) => (
          <line
            key={`${node.x}-${node.y}`}
            x1="50"
            y1="50"
            x2={node.x}
            y2={node.y}
            strokeWidth="1.5"
            strokeDasharray="4 5"
            vectorEffect="non-scaling-stroke"
            className="stroke-ice/60"
          />
        ))}
      </svg>
      <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ice text-deep shadow-[0_0_0_10px_rgba(183,71,50,0.18)]">
        <GraduationCap className="size-9" />
      </span>
      {NODES.map(({ icon: Icon, x, y }) => (
        <span
          key={`${x}-${y}`}
          style={{ left: `${x}%`, top: `${y}%` }}
          className="absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-white/15 bg-deep-2 text-on-deep"
        >
          <Icon className="size-5" />
        </span>
      ))}
    </div>
  );
}
