import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check } from "lucide-react";
import { ServiceCard } from "@/components/service-card";
import { getActiveServices } from "@/lib/service-data";
import { ContactForm } from "@/components/contact-form";
import { businessName } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const services = await getActiveServices();

  return (
    <>
      <main>
        <section className="hero-section">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow">
                <span className="eyebrow-dot" /> Independent technology studio
              </p>
              <h1>Good ideas deserve <span>good engineering.</span></h1>
              <p className="hero-description">
                We build the digital systems behind your next stage of growth —
                with clear scope, thoughtful craft, and a real person on your side.
              </p>
              <div className="hero-actions">
                <Link className="button-link button-dark" href="/services">
                  Explore services <ArrowUpRight aria-hidden="true" size={17} />
                </Link>
                <Link className="button-link button-outline" href="/contact">
                  Get in touch <ArrowUpRight aria-hidden="true" size={17} />
                </Link>
                <a className="text-link" href="#approach">
                  How we work <ArrowDownRight aria-hidden="true" size={16} />
                </a>
              </div>
              <div className="hero-assurance">
                <span><Check aria-hidden="true" size={14} /> Fixed, transparent scope</span>
                <span><Check aria-hidden="true" size={14} /> Direct access to your builder</span>
              </div>
            </div>
            <div aria-label="A diagram representing connected digital systems" className="hero-art" role="img">
              <div className="hero-art-topline">
                <span>BUILD / CONNECT / GROW</span>
                <span className="art-status"><span /> SYSTEMS ONLINE</span>
              </div>
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="orbit orbit-three" />
              <div className="orbit-core">
                <span aria-hidden="true" className="core-glyph">
                  <ArrowUpRight size={20} />
                </span>
                <span>your next idea</span>
              </div>
              <div className="orbit-node node-web"><span className="node-symbol">&lt;/&gt;</span><span>Web</span></div>
              <div className="orbit-node node-ai"><span className="node-symbol">✳</span><span>AI</span></div>
              <div className="orbit-node node-api"><span className="node-symbol">↗</span><span>Connect</span></div>
              <div className="art-caption">
                <span>From first sketch</span><ArrowUpRight aria-hidden="true" size={16} /><span>to real-world impact</span>
              </div>
            </div>
          </div>
          <div className="hero-bottom">
            <span>One partner for your next big step</span>
            <span>WEB · AI · SYSTEMS · SUPPORT</span>
          </div>
        </section>

        <section className="section services-section" id="services">
          <div className="section-heading">
            <div>
              <p className="eyebrow">What we do</p>
              <h2>Technology that earns its place.</h2>
            </div>
            <Link className="text-link section-link" href="/services">
              All services <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <div className="service-grid">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </section>

        <section aria-labelledby="studio-heading" className="studio-section">
          <div className="studio-copy">
            <p className="eyebrow">Independent by design</p>
            <h2 id="studio-heading">A real partner, from first brief to handoff.</h2>
            <p>
              {businessName} is an independent technology studio built around direct
              collaboration. You work with the person shaping and building your
              project—not layers of account handoffs.
            </p>
          </div>
          <div className="studio-proof-list">
            <article className="studio-proof">
              <span className="studio-proof-index">01</span>
              <h3>Direct access to your builder</h3>
              <p>Talk through decisions with the person doing the work.</p>
            </article>
            <article className="studio-proof">
              <span className="studio-proof-index">02</span>
              <h3>Scope before kickoff</h3>
              <p>Agree on deliverables and milestones before implementation.</p>
            </article>
            <article className="studio-proof">
              <span className="studio-proof-index">03</span>
              <h3>A useful handoff</h3>
              <p>Finish with documentation and a clear next step.</p>
            </article>
          </div>
        </section>

        <section className="approach-section" id="approach">
          <div className="approach-intro">
            <p className="eyebrow">A better way to build</p>
            <h2>Clear from the first conversation.</h2>
            <p>
              No mystery process or handoff maze. You work directly with the
              people shaping and building your solution.
            </p>
          </div>
          <div className="approach-steps">
            <article>
              <span className="step-index">01</span>
              <h3>Find the right problem</h3>
              <p>We start with your goals, users, and constraints — then agree on a focused scope.</p>
            </article>
            <article>
              <span className="step-index">02</span>
              <h3>Build with you</h3>
              <p>Small checkpoints keep decisions visible and the work moving in the right direction.</p>
            </article>
            <article>
              <span className="step-index">03</span>
              <h3>Hand off with confidence</h3>
              <p>You receive a production-ready solution, documentation, and a clear next step.</p>
            </article>
          </div>
        </section>

        <section className="closing-cta">
          <div>
            <p className="eyebrow">Ready when you are</p>
            <h2>Let’s make the next step a good one.</h2>
          </div>
          <Link className="button-link button-light" href="/services">
            Explore services <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </section>

        <section aria-labelledby="home-contact-heading" className="home-contact">
          <div>
            <p className="eyebrow">Not sure where to start?</p>
            <h2 id="home-contact-heading">Tell us what you’re working on.</h2>
            <p>Ask a question or share an early idea—no service selection required.</p>
          </div>
          <ContactForm compact />
        </section>
      </main>
    </>
  );
}
