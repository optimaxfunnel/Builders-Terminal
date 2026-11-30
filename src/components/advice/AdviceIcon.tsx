import {
  BadgeCheck, ClipboardList, Flame, FileSignature, Gavel, HardHat, Home, Landmark, PoundSterling, Ruler, Volume2, Zap,
} from "lucide-react";
import type { AdviceArticle } from "@/content/types";

const MAP = {
  planning: Landmark, regs: Ruler, permitted: Home, hiring: HardHat, pricing: PoundSterling, electric: Zap,
  gas: Flame, co: ClipboardList, contract: FileSignature, dispute: Gavel, noise: Volume2, trust: BadgeCheck,
} as const;

/** Blueprint-style tile used for advice cards and article banners. */
export default function AdviceIcon({ icon, className = "", size = "md" }: { icon: AdviceArticle["icon"]; className?: string; size?: "md" | "lg" }) {
  const Icon = MAP[icon];
  return (
    <div
      className={`relative grid place-items-center overflow-hidden bg-[#1f4f93] text-white ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(135deg, #3d87eb, #00408e)",
        backgroundSize: "22px 22px, 22px 22px, 100% 100%",
      }}
    >
      <Icon className={size === "lg" ? "h-20 w-20 opacity-90" : "h-12 w-12 opacity-90"} strokeWidth={1.3} />
    </div>
  );
}
