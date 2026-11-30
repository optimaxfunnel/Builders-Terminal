import { useId } from "react";

type Props = {
  label: string;
  error?: string;
  hint?: string;
  children: (id: string, describedBy?: string) => React.ReactNode;
  className?: string;
};

/** Label + control + error message, Bootstrap "form-group" style. */
export default function Field({ label, error, hint, children, className = "" }: Props) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`mb-4 ${error ? "has-error" : ""} ${className}`}>
      <label htmlFor={id} className="form-label">{label}</label>
      {children(id, describedBy)}
      {hint && !error ? <span id={hintId} className="mt-1 block text-[12px] text-muted">{hint}</span> : null}
      {error ? <span id={errId} role="alert" className="field-error">{error}</span> : null}
    </div>
  );
}
