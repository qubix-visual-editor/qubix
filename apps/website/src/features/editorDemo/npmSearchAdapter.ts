import { LIST_SEARCH_REFRESH_CONTEXT, type ListSearchAdapter } from "@qubix-editor/editor/editor";

const NPM_SEARCH_URL = "https://registry.npmjs.org/-/v1/search";
const NPM_PACKAGE_URL = "https://registry.npmjs.org";

type NpmSearchPackage = {
  name: string;
  version: string;
  description?: string;
};

type NpmSearchResult = {
  name: string;
  version: string;
  description: string;
  unpackedSize?: number;
};

type NpmPackageItem = {
  name: string;
  version: string;
  size: string;
  description: string;
};

type NpmSearchResponse = {
  objects?: Array<{ package: NpmSearchPackage }>;
};

type NpmVersionResponse = {
  dist?: {
    unpackedSize?: number;
  };
};

type NpmPackageMetadataResponse = {
  "dist-tags"?: {
    latest?: string;
  };
  description?: string;
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function fetchPackageSize(
  name: string,
  version: string,
  signal: AbortSignal,
): Promise<number | undefined> {
  const response = await fetch(`${NPM_PACKAGE_URL}/${encodeURIComponent(name)}/${version}`, {
    signal,
  });

  if (!response.ok) return undefined;

  const data = (await response.json()) as NpmVersionResponse;

  return data.dist?.unpackedSize;
}

async function fetchPackageByName(name: string, signal: AbortSignal): Promise<NpmSearchResult> {
  const response = await fetch(`${NPM_PACKAGE_URL}/${encodeURIComponent(name)}`, { signal });

  if (!response.ok) {
    throw new Error(`npm package request failed for ${name}`);
  }

  const data = (await response.json()) as NpmPackageMetadataResponse;
  const version = data["dist-tags"]?.latest ?? "0.0.0";

  let unpackedSize: number | undefined;

  try {
    unpackedSize = await fetchPackageSize(name, version, signal);
  } catch {
    unpackedSize = undefined;
  }

  return {
    name,
    version,
    description: data.description ?? "",
    unpackedSize,
  };
}

async function searchNpmRegistry(query: string, signal: AbortSignal): Promise<NpmSearchResult[]> {
  const response = await fetch(`${NPM_SEARCH_URL}?text=${encodeURIComponent(query)}&size=12`, {
    signal,
  });

  if (!response.ok) {
    throw new Error("npm search request failed");
  }

  const data = (await response.json()) as NpmSearchResponse;
  const packages = data.objects?.map((entry) => entry.package) ?? [];

  return Promise.all(
    packages.map(async (pkg): Promise<NpmSearchResult> => {
      let unpackedSize: number | undefined;

      try {
        unpackedSize = await fetchPackageSize(pkg.name, pkg.version, signal);
      } catch {
        unpackedSize = undefined;
      }

      return {
        name: pkg.name,
        version: pkg.version,
        description: pkg.description ?? "",
        unpackedSize,
      };
    }),
  );
}

export const npmSearchAdapter: ListSearchAdapter<NpmPackageItem, NpmSearchResult> = {
  key: "npm",
  hint: "Searches the public npm registry",
  refreshable: true,
  contexts: [
    {
      id: "test2",
      label: "Label",
    },
    {
      id: "test",
      label: "Test",
    },
  ],
  search: async ({ query, signal, context, items }) => {
    if (context === LIST_SEARCH_REFRESH_CONTEXT) {
      const packages = items ?? [];

      return Promise.all(packages.map((pkg) => fetchPackageByName(pkg.name, signal)));
    }

    return searchNpmRegistry(query, signal);
  },
  mapResultToListItem,
  getResultTitle: (item) => item.name,
  getResultSubtitle: (result) => {
    const size =
      result.unpackedSize !== undefined ? formatBytes(result.unpackedSize) : "Size unknown";

    return `${result.version} · ${size}`;
  },
  getListItemId: (item) => item.name,
};

function mapResultToListItem(result: NpmSearchResult): NpmPackageItem {
  return {
    name: result.name,
    version: result.version,
    size: result.unpackedSize !== undefined ? formatBytes(result.unpackedSize) : "—",
    description: result.description,
  };
}
