import {
  createParser,
  parseAsBoolean,
  parseAsString,
  useQueryState,
  useQueryStates,
} from 'nuqs';

export function useBrowserSearch() {
  return useQueryStates(
    {
      content: parseAsString.withDefault(''),
      isOpen: parseAsBoolean.withDefault(false),
    },
    {
      urlKeys: {
        content: 'bs-search',
        isOpen: 'bs-search-open',
      },
    },
  );
}

export function useBrowserSelectedNode() {
  return useQueryState('bs-selected', {
    defaultValue: '',
    history: 'push',
  });
}

// Custom parser for browser view state
// This creates a cleaner URL representation:
// - 'p' for preview
// - 'm' for markdown
// - 'd' for metadata (data)
// - 'r' for raw
export const parseAsBrowserView = createParser({
  parse(queryValue) {
    // Map short codes to full view names
    const viewMap: Record<string, 'preview' | 'markdown' | 'metadata' | 'raw'> =
      {
        p: 'preview',
        m: 'markdown',
        d: 'metadata',
        r: 'raw',
        // Also support full names for backward compatibility
        preview: 'preview',
        markdown: 'markdown',
        metadata: 'metadata',
        raw: 'raw',
      };

    // Return the mapped view or default to 'preview' if invalid
    return viewMap[queryValue] || 'preview';
  },
  serialize(value) {
    // Map full view names to short codes
    const shortCodeMap: Record<string, string> = {
      preview: 'p',
      markdown: 'm',
      metadata: 'd',
      raw: 'r',
    };

    // Return the short code or 'p' as default
    return shortCodeMap[value] || 'p';
  },
});

// Hook for browser view state
export function useBrowserView() {
  return useQueryState(
    'bv',
    parseAsBrowserView.withDefault('preview').withOptions({
      history: 'push',
    }),
  );
}

const parseAsOpenNodes = createParser<Record<string, boolean>>({
  parse(queryValue) {
    if (!queryValue) return {};
    try {
      return JSON.parse(queryValue);
    } catch (e) {
      return {};
    }
  },
  serialize(value) {
    return JSON.stringify(value);
  },
  eq: (a, b) => {
    // Both falsy (shouldn't happen, but safe)
    if (!a && !b) return true;
    // One is falsy, the other isn't
    if (!a || !b) return false;
    // Both objects: compare keys and values
    const aKeys = Object.keys(a);
    const bKeys = Object.keys(b);
    if (aKeys.length !== bKeys.length) return false;
    return aKeys.every((key) => a[key] === b[key]);
  },
});

export function useBrowserOpenNodes() {
  return useQueryState(
    'bs-open-nodes',
    parseAsOpenNodes.withDefault({}).withOptions({
      history: 'push',
      clearOnDefault: true,
    }),
  );
}
