import type { ReactNode } from "react";

export function Section({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={["k-band", className].filter(Boolean).join(" ")}>
      <div className="k-shell">{children}</div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  as = "h2",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Retained for API compatibility; headings are left-aligned by design. */
  align?: "center" | "left";
  as?: "h1" | "h2";
}) {
  const Heading = as;
  return (
    <div className="k-section-head">
      <div>
        {eyebrow && <span className="k-eyebrow">{eyebrow}</span>}
        <Heading className={as === "h1" ? "k-display" : "k-h2"}>{title}</Heading>
      </div>
      {description && <p className="k-text">{description}</p>}
    </div>
  );
}
