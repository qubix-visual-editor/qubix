import { useState } from "react";
import { readSetting, remember } from "./storage";

const colors = ["#7c3aed", "#0f766e", "#c2410c", "#be185d", "#2563eb", "#4d7c0f"];

const icons = ["🦊", "🐼", "🦉", "🐙", "🐳", "🦝", "🐝", "🐸"];

function identity() {
  const [colorIndex, iconIndex] = crypto.getRandomValues(new Uint32Array(2));

  const name = readSetting("qubix.guest").slice(0, 40);

  return {
    color: colors[colorIndex % colors.length],
    emoji: icons[iconIndex % icons.length],
    name,
  };
}

export function useGuest() {
  const [user, setUser] = useState(identity);
  const [editing, setEditing] = useState(false);

  function rename(name: string) {
    setUser({ ...user, name });
    remember("qubix.guest", name);
  }

  return { user, editing, setEditing, rename };
}
