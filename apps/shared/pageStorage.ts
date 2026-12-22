type Result<Page> = { success: true; data: Page } | { success: false };

export function pageStorage<Page>(
  draftKey: string,
  publishedKey: string,
  validate: (page: Page) => Result<Page>,
) {
  function read(key: string, fallback: Page) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const result = validate(JSON.parse(raw));
        if (result.success) return result.data;
      }
    } catch {
      // Storage may be disabled or contain an incomplete JSON document.
    }
    return fallback;
  }
  return {
    published: (fallback: Page) => read(publishedKey, fallback),
    draft: (published: Page) => read(draftKey, published),
    async saveDraft(page: Page) {
      localStorage.setItem(draftKey, JSON.stringify(page));
    },
    async publish(page: Page) {
      localStorage.setItem(publishedKey, JSON.stringify(page));
      localStorage.removeItem(draftKey);
    },
  };
}
