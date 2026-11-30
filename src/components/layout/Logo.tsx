// Text wordmark matching the reference logo (heavy black "BuildersTerminal").
// To use the original artwork instead, drop it at /public/images/logo.png and
// replace this component's body with an <Image>.
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`block select-none text-[22px] leading-none font-bold tracking-[-0.04em] sm:text-[26px] ${
        light ? "text-white" : "text-black"
      }`}
    >
      Builders<span className="tracking-[-0.05em]">Terminal</span>
    </span>
  );
}
