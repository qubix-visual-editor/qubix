import { describe, expect, it } from "vitest";

import { createPropPatchByPath, getPropByPath, setPropByPath } from "./propPath";

describe("propPath", () => {
  it("reads nested values by dot-path", () => {
    const props = {
      product: {
        slug: "product",
      },
    };

    expect(getPropByPath(props, "product.slug", "default")).toBe("product");
    expect(getPropByPath(props, "product.name", "default")).toBe("default");
  });

  it("keeps an explicit null instead of the default", () => {
    expect(getPropByPath({ color: null }, "color", "#000")).toBeNull();
    expect(getPropByPath({ product: { slug: null } }, "product.slug", "default")).toBeNull();
  });

  it("sets nested values immutably by dot-path", () => {
    const props = {
      product: {
        slug: "product",
      },
    };

    const nextProps = setPropByPath(props, "product.slug", "updated-product");

    expect(nextProps).toEqual({
      product: {
        slug: "updated-product",
      },
    });
    expect(nextProps).not.toBe(props);
    expect(nextProps.product).not.toBe(props.product);
  });

  it("creates top-level patch for nested updates", () => {
    const props = {
      product: {
        slug: "product",
        image: "old-image",
      },
      title: "Card",
    };

    const patch = createPropPatchByPath(props, "product.image", "new-image");

    expect(patch).toEqual({
      product: {
        slug: "product",
        image: "new-image",
      },
    });
    expect("title" in patch).toBe(false);
  });

  it("patches undefined to delete a top-level prop", () => {
    const props = {
      color: ["#000"],
      content: ["Hello"],
    };

    expect(createPropPatchByPath(props, "color", undefined)).toEqual({ color: undefined });
    expect(setPropByPath(props, "color", undefined)).toEqual({ content: ["Hello"] });
  });
});
