import type { BlockGeneratorOptions } from "../types.js";

export function renderNativeComponent({
  blockName,
  fields,
  framework,
  style,
}: BlockGeneratorOptions) {
  const vue = framework === "vue";
  const tailwind = style === "tailwind";
  const section = tailwind ? "qubix-layout-root bg-stone-100" : "qubix-layout-root root";
  const container = tailwind
    ? "qubix-layout-container flex flex-col gap-4"
    : "qubix-layout-container container";
  const content = fields
    .map(({ name, type }) => {
      const tag = type === "text" ? "h2" : "p";
      const classes = tailwind ? (type === "text" ? "text-2xl font-semibold" : "text-base") : name;
      const value = vue ? `props.${name}` : `${name}()`;

      return `      <${tag} class="${classes}" data-editable-text="${name}">{{ ${value} }}</${tag}>`;
    })
    .join("\n");

  if (vue) {
    const styles = tailwind
      ? ""
      : `\n<style scoped lang="${style}" src="./${blockName}.${style}"></style>\n`;
    const inputs = fields.map(({ name }) => `  ${name}: ${blockName}Props["${name}"];`).join("\n");

    return `<script setup lang="ts">
import type { QubixRootProps } from "@qubix-editor/vue/integration";
import type { ${blockName}Props } from "./${blockName}.config";

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  rootProps: QubixRootProps;
${inputs}
}>();
</script>

<template>
  <section v-bind="props.rootProps" class="${section}">
    <div class="${container}">
${content}
    </div>
  </section>
</template>
${styles}`;
  }

  const styles = tailwind ? "" : `  styleUrl: "./${blockName}.${style}",\n`;
  const inputs = fields
    .map(({ name }) => `  readonly ${name} = input.required<${blockName}Props["${name}"]>();`)
    .join("\n");

  return `import { Component, input } from "@angular/core";
import { QubixRootDirective, type QubixRootProps } from "@qubix-editor/angular/integration";
import type { ${blockName}Props } from "./${blockName}.config";

@Component({
  selector: "app-${blockName.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()}",
  standalone: true,
  imports: [QubixRootDirective],
  host: { style: "display: contents" },
${styles}  template: \`
    <section [qubixRoot]="rootProps()" class="${section}">
      <div class="${container}">
${content
  .split("\n")
  .map((line) => "  " + line)
  .join("\n")}
      </div>
    </section>
  \`,
})
export class ${blockName} {
  readonly rootProps = input.required<QubixRootProps>();
${inputs}
}
`;
}
