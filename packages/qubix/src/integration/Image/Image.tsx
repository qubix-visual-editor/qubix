import { useMemo, type CSSProperties } from "react";

import { type DeviceStyles, type DeviceLayout } from "@/validation";

import { getQubixRootProps } from "../qubixSurface";
import { useDevice } from "../useQubix";
import { getValueForMode, resolveImagePropForMode } from "../utils";

import { type ImageProps } from "./types";

import styles from "./Image.module.scss";

type ImageQubixProps = ImageProps & {
  layout?: DeviceLayout;
  styles?: DeviceStyles;
};

export function Image({
  url,
  link,
  loading = ["lazy"],
  objectFit = ["cover"],
  layout,
  styles: blockStyles,
}: ImageQubixProps) {
  const device = useDevice();
  const { imageUrl, aspectStr } = resolveImagePropForMode(url, device);

  const imageProps = useMemo(
    () => ({
      className: styles.image,
      loading: getValueForMode(loading, device) as "lazy" | "eager",
      src: imageUrl,
      ...(aspectStr
        ? {
            width: aspectStr.split("x")[0],
            height: aspectStr.split("x")[1],
          }
        : {}),
    }),
    [aspectStr, device, imageUrl, loading],
  );

  if (!imageUrl) return null;

  const imageFrameStyle = {
    "--image-object-fit": getValueForMode(objectFit, device),
  } as CSSProperties;

  const container = getQubixRootProps(layout, { type: "image", styles: blockStyles });

  return (
    <div className={styles.root} {...container} style={{ ...container.style, ...imageFrameStyle }}>
      <div className={styles.container}>
        {link?.href && link.href !== "#" ? (
          <a
            className={styles.link}
            href={link.href}
            target={link.isNewTab ? "_blank" : "_self"}
            rel={link.isNewTab ? "noopener noreferrer" : undefined}
          >
            <img {...imageProps} alt="" />
          </a>
        ) : (
          <img {...imageProps} alt="" />
        )}
      </div>
    </div>
  );
}
