export default function Alert({ kind = "error", children }: { kind?: "error" | "success" | "info"; children: React.ReactNode }) {
  const styles = {
    error: "bg-danger/10 text-danger border-danger/30",
    success: "bg-success/10 text-[#2d7a2d] border-success/30",
    info: "bg-brand-light/20 text-navy border-brand-light",
  }[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`mb-4 rounded-[3px] border px-3 py-2 text-[14px] ${styles}`}>
      {children}
    </div>
  );
}
