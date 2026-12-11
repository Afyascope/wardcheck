import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    const subject = encodeURIComponent("WardCheck newsletter subscription");
    const body = encodeURIComponent(
      `Please add this address to the WardCheck newsletter:\n\n${trimmed}\n`,
    );
    window.location.href = `mailto:support@wardcheck.co.ke?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="bg-forest text-white"
    >
      <div className="editorial-container grid gap-8 py-12 lg:grid-cols-12 lg:items-start lg:py-16">
        <div className="lg:col-span-7">
          <p className="text-sm font-semibold text-sage">The WardCheck newsletter</p>
          <h2
            id="newsletter-heading"
            className="mt-3 max-w-2xl font-serif text-3xl font-medium leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl"
          >
            The healthcare workforce story, beyond the headline.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-sage">
            Workplace evidence, salary context and policy notes for healthcare
            professionals in Kenya and across Africa.
          </p>
        </div>

        <div className="lg:col-span-5">
          {submitted ? (
            <div className="border-t border-white/30 pt-5">
              <p className="font-serif text-2xl text-white">Your email app should open now.</p>
              <p className="mt-2 text-sm leading-6 text-sage">
                Send the message to finish subscribing. You can also write to{" "}
                <a
                  href="mailto:support@wardcheck.co.ke"
                  className="underline decoration-white/40 underline-offset-4 hover:decoration-white"
                >
                  support@wardcheck.co.ke
                </a>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="newsletter-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="min-h-11 w-full border border-white/40 bg-transparent px-3 text-sm text-white placeholder:text-sage/70 focus:border-white focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 border border-white bg-white px-4 text-sm font-semibold text-forest transition-colors hover:bg-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest"
                >
                  Subscribe
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs leading-5 text-sage">
                We use your email only for this newsletter. Read our{" "}
                <Link
                  href="/privacy"
                  className="underline decoration-sage/40 underline-offset-2 hover:decoration-white"
                >
                  privacy policy
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
