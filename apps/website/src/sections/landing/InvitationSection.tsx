import { getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";

import type { InvitationProps } from "./fields";
import { LandingActions } from "./LandingActions";

export function InvitationSection({ heading, description, layout, className }: InvitationProps) {
  return (
    <section
      {...getQubixRootProps(layout, { type: "landingInvitation" })}
      className={clsx("landing-invitation", className)}
      id="try"
    >
      <h2 data-editable-text="heading">{heading}</h2>
      <p data-editable-text="description">{description}</p>
      <LandingActions />
    </section>
  );
}
