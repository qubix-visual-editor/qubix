import { onContentUpdated } from "vitepress";
import { onMounted, onUnmounted } from "vue";

const frameworks = ["React", "Vue", "Angular"];

export function useFrameworkTabs() {
  let selected: string | undefined;

  function sync() {
    if (!selected) return;

    for (const group of document.querySelectorAll(".vp-code-group")) {
      const tabs = Array.from(group.querySelectorAll<HTMLLabelElement>(".tabs label"));
      const index = tabs.findIndex((tab) => tab.dataset.title === selected);
      const input = tabs[index]?.control;
      const blocks = group.querySelector(".blocks")?.children;

      if (!(input instanceof HTMLInputElement) || !blocks?.[index]) continue;

      // Using click() here would scroll each off-screen code group into view.
      input.checked = true;
      Array.from(blocks).forEach((block, i) => block.classList.toggle("active", i === index));
    }
  }

  function select(event: Event) {
    const input = event.target;

    if (!(input instanceof HTMLInputElement) || !input.matches(".vp-code-group .tabs input"))
      return;

    const title = input.labels?.[0]?.dataset.title;

    if (!title || !frameworks.includes(title)) return;

    selected = title;
    sync();
  }

  onContentUpdated(sync);
  onMounted(() => document.addEventListener("change", select));
  onUnmounted(() => document.removeEventListener("change", select));
}
