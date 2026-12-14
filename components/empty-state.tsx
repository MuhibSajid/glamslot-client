import Link from "next/link";

export default function EmptyState({
  title,
  text,
  href,
  action,
}: {
  title: string;
  text?: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="panel" style={{ textAlign: "center", padding: "48px 20px" }}>
      <h2 style={{ justifyContent: "center", marginBottom: 8 }}>{title}</h2>
      {text && <p style={{ color: "var(--ink-muted)" }}>{text}</p>}
      {href && action && (
        <Link
          className="btn btn-plum btn-sm"
          href={href}
          style={{ marginTop: 16 }}
        >
          {action}
        </Link>
      )}
    </div>
  );
}