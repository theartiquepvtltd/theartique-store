import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { businessName } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Get in touch",
  description: `Ask a question or tell ${businessName} about your project. You do not need to choose a service before getting in touch.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main className="contact-page">
      <div className="contact-layout">
        <section aria-labelledby="contact-heading" className="contact-intro">
          <p className="eyebrow">Start a conversation</p>
          <h1 id="contact-heading">Tell us what you’re planning.</h1>
          <p>
            Share a question, a challenge, or an early idea. You do not need to
            choose a service or have a finished brief before reaching out.
          </p>
          <div className="contact-prompt">
            <span className="contact-prompt-index">A good first note includes</span>
            <p>What you are trying to make easier, who it is for, and what a useful outcome looks like.</p>
          </div>
        </section>
        <section aria-label="Send an inquiry" className="contact-panel">
          <ContactForm />
        </section>
      </div>
    </main>
  );
}
