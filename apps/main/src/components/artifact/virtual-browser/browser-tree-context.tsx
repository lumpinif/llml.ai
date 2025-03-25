'use client';

import { createContext, useContext, useState } from 'react';
import { type TreeApi } from 'react-arborist';
import { type GmailItem } from './gmail';

/**
 * Browser Tree Context Type Definition
 */
export interface BrowserTreeContextType {
  tree: TreeApi<GmailItem> | null;
  setTree: (tree: TreeApi<GmailItem> | null) => void;
}

/**
 * Create the context with default values
 */
const BrowserTreeContext = createContext<BrowserTreeContextType>({
  tree: null,
  setTree: () => {},
});

/**
 * Provider component for browser tree context
 */
export function BrowserTreeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tree, setTree] = useState<TreeApi<GmailItem> | null>(null);

  return (
    <BrowserTreeContext.Provider
      value={{
        tree,
        setTree,
      }}
    >
      {children}
    </BrowserTreeContext.Provider>
  );
}

/**
 * Hook to access browser tree context
 */
export function useBrowserTree(): BrowserTreeContextType {
  const context = useContext(BrowserTreeContext);

  if (!context) {
    throw new Error('useBrowserTree must be used within a BrowserTreeProvider');
  }

  return context;
}
