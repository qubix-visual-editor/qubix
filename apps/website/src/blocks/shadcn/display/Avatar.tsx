/* eslint-disable react-refresh/only-export-components */
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import type { InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";
import { field } from "@qubix-editor/editor/schema";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { ShadcnBlockShell } from "../lib/ShadcnBlockShell";

export const shadcnAvatarCatalogProps = {
  src: field.text({
    label: "Image URL",
    default: "https://github.com/shadcn.png",
  }),
  fallback: field.text({ label: "Fallback", default: "CN" }),
  alt: field.text({ label: "Alt text", default: "Avatar" }),
} as const;

export type ShadcnAvatarProps = InferPropsFromFieldDefinitions<typeof shadcnAvatarCatalogProps>;

export function ShadcnAvatarBlock({
  src,
  fallback,
  alt,
  layout,
  className,
}: ShadcnAvatarProps & { layout?: DeviceLayout; className?: string }) {
  return (
    <ShadcnBlockShell layout={layout} type="shadcnAvatar" className={className}>
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src={src} alt={alt} />
          <AvatarFallback data-editable-text="fallback">{fallback}</AvatarFallback>
        </Avatar>
        <span className="text-sm text-muted-foreground" data-editable-text="alt">
          {alt}
        </span>
      </div>
    </ShadcnBlockShell>
  );
}
