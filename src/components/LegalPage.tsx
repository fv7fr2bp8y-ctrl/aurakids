import Link from "next/link";

// Plain layout of the German legal pages, same look as /usloviya and /privacy.
export const linkStyle: React.CSSProperties = { color: "#FFD93D" };
export const ulStyle: React.CSSProperties = { margin: "8px 0", paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 };

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 22px 80px", lineHeight: 1.7, color: "#EDE7F6" }}>
      <Link href="/de/gutenachtgeschichte-zum-anhoeren" style={{ color: "#FFD93D", textDecoration: "none", fontSize: 14 }}>← AuraKids</Link>
      <h1 style={{ fontSize: 30, fontWeight: 800, margin: "18px 0 6px", color: "#fff", overflowWrap: "anywhere" }}>{title}</h1>
      <p style={{ fontSize: 13, color: "rgba(237,231,246,0.6)", marginBottom: 28 }}>{updated}</p>
      {children}
    </main>
  );
}

export function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 6 }}>{title}</h2>
      <div style={{ fontSize: 15, color: "rgba(237,231,246,0.85)" }}>{children}</div>
    </section>
  );
}
