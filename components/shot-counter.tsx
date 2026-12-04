import { Camera } from "lucide-react";

export function ShotCounter({ remaining, total = 10 }: { remaining: number; total?: number }) {
  return (
    <div className="shot-counter flex items-center gap-3" aria-label={`${remaining} of ${total} shots remaining`}>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={`shot-counter-dot h-1.5 w-1.5 rounded-full transition-all duration-500 ${
              index < remaining ? "is-remaining bg-[#FBF7F0]" : "bg-[#FBF7F0]/20"
            }`}
          />
        ))}
      </div>
      <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#FBF7F0]">
        <Camera className="h-3.5 w-3.5" />
        {remaining} left
      </span>
    </div>
  );
}

