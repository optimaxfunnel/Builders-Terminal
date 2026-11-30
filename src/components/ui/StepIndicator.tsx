type Props = {
  steps: string[];
  current: number; // 1-based
  maxReached: number;
  onSelect: (step: number) => void;
};

/** Numbered step circles joined by a line (Bootstrap "stepwizard" look). Unreached steps are disabled. */
export default function StepIndicator({ steps, current, maxReached, onSelect }: Props) {
  return (
    <ol className="relative mb-8 flex justify-between" aria-label="Progress">
      <span className="absolute top-[15px] right-[8%] left-[8%] h-px bg-[#ccc]" aria-hidden="true" />
      {steps.map((label, i) => {
        const n = i + 1;
        const active = n === current;
        const reachable = n <= maxReached;
        return (
          <li key={label} className="relative z-10 flex flex-1 flex-col items-center">
            <button
              type="button"
              disabled={!reachable}
              onClick={() => onSelect(n)}
              aria-current={active ? "step" : undefined}
              aria-label={`Step ${n}: ${label}`}
              className={`grid h-[30px] w-[30px] place-items-center rounded-full border text-[12px] transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : reachable
                    ? "cursor-pointer border-brand bg-white text-brand hover:bg-brand-light/40"
                    : "cursor-not-allowed border-[#ccc] bg-white text-muted"
              }`}
            >
              {n}
            </button>
            <span className={`mt-1 text-center text-[11px] ${active ? "text-brand underline" : "text-brand"}`}>Step {n}</span>
          </li>
        );
      })}
    </ol>
  );
}
