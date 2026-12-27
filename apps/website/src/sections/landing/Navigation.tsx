import { QubixLogo } from "@qubix-editor/brand";
import { Menu, X } from "lucide-react";
import { useId, useState } from "react";

import type { IntroProps } from "./fields";
import { IntroLinks } from "./LandingActions";

export function Navigation({ menu, headerButtons }: Pick<IntroProps, "menu" | "headerButtons">) {
  const menuId = useId();
  const [open, setOpen] = useState(false);

  return (
    <header
      className="landing-nav"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <a className="wordmark" href="#/home">
        <QubixLogo />
        Qubix
      </a>

      <nav aria-label="Main" id={menuId} data-open={open} onClick={() => setOpen(false)}>
        <IntroLinks field="menu" items={menu} />
        <IntroLinks field="headerButtons" items={headerButtons} />
      </nav>

      <button
        className="landing-menu"
        type="button"
        data-qubix-disclosure=""
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Menu"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
