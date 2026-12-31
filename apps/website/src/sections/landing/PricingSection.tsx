import { getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";
import { ArrowRight, Check, Cloud, Mail, Server } from "lucide-react";

import { CONTACT_EMAIL, LINKS } from "../../lib/links";

import type { PricingProps } from "./fields";

const plans = [
  {
    name: "Free",
    features: [
      "1 room for up to 2 people",
      "Live editing without voice chat",
      "No license key required",
    ],
  },
  {
    name: "Pro",
    features: [
      "Configurable room and participant limits",
      "Optional voice chat via LiveKit",
      "One license per server instance",
    ],
  },
  {
    name: "Personal",
    features: [
      "1 room for up to 5 people",
      "Voice chat included",
      "One subscription covers everyone in the room",
    ],
  },
];

export function PricingSection({ heading, description, layout, className }: PricingProps) {
  return (
    <section
      {...getQubixRootProps(layout, { type: "landingPricing" })}
      id="pricing"
      className={clsx("landing-pricing", className)}
    >
      <h2 data-editable-text="heading">{heading}</h2>
      <p data-editable-text="description">{description}</p>
      <div className="pricing-grid">
        {plans.map(({ name, features }) => {
          const hosted = name === "Personal";
          const HostIcon = hosted ? Cloud : Server;
          const free = name === "Free";
          const Icon = free ? ArrowRight : Mail;
          const subject = encodeURIComponent(`Qubix ${name} subscription`);

          return (
            <article key={name} className={clsx("pricing-card", hosted && "pricing-hosted")}>
              <span>
                <HostIcon size={18} aria-hidden />
                {hosted ? "Hosted by Qubix" : "Self-hosted"}
              </span>
              <h3>{name}</h3>
              <ul>
                {features.map((feature) => (
                  <li key={feature}>
                    <Check size={18} aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href={free ? LINKS.selfHosted : `mailto:${CONTACT_EMAIL}?subject=${subject}`}
                aria-label={free ? "Get started with Free" : `Contact us about ${name}`}
              >
                {free ? "Get started" : "Contact us"} <Icon size={17} aria-hidden />
              </a>
            </article>
          );
        })}
      </div>
      <p>
        Have questions? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
    </section>
  );
}
