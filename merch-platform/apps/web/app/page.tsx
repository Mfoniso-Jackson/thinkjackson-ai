import Link from "next/link";

export default function Home() {
  return (
    <div className="stack" style={{ gap: 40 }}>
      <section className="stack" style={{ paddingTop: 24 }}>
        <h1>Turn an idea into merchandise you can sell.</h1>
        <p className="lede">
          Describe a design, refine it with AI, put it on T-shirts, hoodies, mugs and tote bags, and open
          your own shop. We handle printing and UK delivery. No inventory, no design skills.
        </p>
        <div className="row">
          <Link href="/studio" className="btn primary">
            Start creating
          </Link>
          <Link href="/login?intent=sell" className="btn">
            Sell your own merch
          </Link>
        </div>
      </section>

      <section className="grid" aria-label="How it works">
        {[
          ["1. Create", "Generate artwork from a prompt or upload your own."],
          ["2. Customise", "Place it on a product and preview the result."],
          ["3. Sell", "Publish to your storefront and share the link."],
          ["4. Get paid", "Every order is printed, shipped and tracked for you."]
        ].map(([title, body]) => (
          <div className="card" key={title}>
            <h2>{title}</h2>
            <p className="muted" style={{ margin: 0 }}>
              {body}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
