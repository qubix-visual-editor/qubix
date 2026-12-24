import { type PageConfig } from "@/validation";

import { mergePartialRecord } from "./operations/updateFrame";

export const updatePageSettings = (
  config: PageConfig,
  settings: Partial<PageConfig["pageSettings"]>,
): PageConfig => {
  const layoutUpdate = settings?.layout;
  const seoUpdate = settings?.seo;

  return {
    ...config,
    pageSettings: {
      ...(config.pageSettings || {}),
      ...settings,
      ...(layoutUpdate !== undefined
        ? {
            layout: mergePartialRecord(config.pageSettings?.layout, layoutUpdate),
          }
        : {}),
      ...(seoUpdate !== undefined
        ? {
            seo: {
              ...config.pageSettings?.seo,
              ...seoUpdate,
              ...(seoUpdate.og !== undefined
                ? {
                    og: {
                      ...config.pageSettings?.seo?.og,
                      ...seoUpdate.og,
                    },
                  }
                : {}),
              ...(seoUpdate.twitter !== undefined
                ? {
                    twitter: {
                      ...config.pageSettings?.seo?.twitter,
                      ...seoUpdate.twitter,
                    },
                  }
                : {}),
            },
          }
        : {}),
    },
  };
};
