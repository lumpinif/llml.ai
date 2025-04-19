'use client';

import {
  useBrowserOpenNodes,
  useBrowserSelectedNode,
} from '@/hooks/use-browser-sidebar';
import type { LinksTreesDB } from '@llml/supabase/types';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { NodeApi, TreeApi } from 'react-arborist';

interface BrowserTreeContextValue {
  treeApi: TreeApi<LinksTreesDB> | undefined;
  setTreeApi: (api: TreeApi<LinksTreesDB> | undefined) => void;
  expandAll: () => void;
  collapseAll: () => void;
  expandNodeParents: (nodeId: string) => void;
  selectNode: (nodeId: string) => void;
  toggleNode: (nodeId: string) => void;
  isNodeSelected: (nodeId: string) => boolean;
  isNodeExpanded: (nodeId: string) => boolean;
  hasSelectedDescendant: (nodeId: string) => boolean;
  getNode: (nodeId: string) => NodeApi<LinksTreesDB> | undefined;
  getExpandState: () => 'expanded' | 'collapsed' | 'mixed';
}

const BrowserTreeContext = createContext<BrowserTreeContextValue | undefined>(
  undefined,
);

export function BrowserTreeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [treeApi, setTreeApi] = useState<TreeApi<LinksTreesDB> | undefined>(
    undefined,
  );
  const [selectedNode, setSelectedNode] = useBrowserSelectedNode();
  const [openNodes, setOpenNodes] = useBrowserOpenNodes();

  // Get a node by its ID
  const getNode = useCallback(
    (nodeId: string): NodeApi<LinksTreesDB> | undefined => {
      if (!treeApi) return undefined;
      const node = treeApi.get(nodeId);
      return node || undefined;
    },
    [treeApi],
  );

  // Check if a node is selected
  const isNodeSelected = useCallback(
    (nodeId: string): boolean => {
      return selectedNode === nodeId;
    },
    [selectedNode],
  );

  // Check if a node is expanded
  const isNodeExpanded = useCallback(
    (nodeId: string): boolean => {
      return Boolean(openNodes?.[nodeId]);
    },
    [openNodes],
  );

  // Select a node
  const selectNode = useCallback(
    (nodeId: string) => {
      if (!treeApi) return;

      const node = treeApi.get(nodeId);
      if (node) {
        node.select();
        setSelectedNode(nodeId);
      }
    },
    [treeApi, setSelectedNode],
  );

  // Toggle a node's expanded state
  const toggleNode = useCallback(
    (nodeId: string) => {
      if (!treeApi) return;

      const node = treeApi.get(nodeId);
      if (node && !node.isLeaf) {
        node.toggle();

        // Update NUQS state
        setOpenNodes((prev) => {
          const newState = { ...prev };
          if (node.isOpen) {
            newState[nodeId] = true;
          } else {
            delete newState[nodeId];
          }
          return newState;
        });
      }
    },
    [treeApi, setOpenNodes],
  );

  // Expand all parent nodes of a specific node
  const expandNodeParents = useCallback(
    (nodeId: string) => {
      if (!treeApi) return;

      const node = treeApi.get(nodeId);
      if (node) {
        node.openParents();

        // Update NUQS state with all open parent nodes
        const newOpenState = { ...openNodes };
        let currentNode = node;

        while (currentNode.parent) {
          newOpenState[currentNode.parent.id] = true;
          currentNode = currentNode.parent;
        }

        setOpenNodes(newOpenState);
      }
    },
    [treeApi, openNodes, setOpenNodes],
  );

  // Expand all nodes
  const expandAll = useCallback(() => {
    if (!treeApi) return;

    treeApi.openAll();

    // Update NUQS state
    const newOpenState: Record<string, boolean> = {};
    for (const node of treeApi.visibleNodes) {
      if (!node.isLeaf) {
        newOpenState[node.id] = true;
      }
    }
    setOpenNodes(newOpenState);
  }, [treeApi, setOpenNodes]);

  // Collapse all nodes
  const collapseAll = useCallback(() => {
    if (!treeApi) return;

    treeApi.closeAll();

    // Clear NUQS open state
    setOpenNodes({});
  }, [treeApi, setOpenNodes]);

  // Get the overall expand state of the tree
  const getExpandState = useCallback((): 'expanded' | 'collapsed' | 'mixed' => {
    if (!treeApi) return 'collapsed';

    const nonLeafNodes = treeApi.visibleNodes.filter((node) => !node.isLeaf);
    if (nonLeafNodes.length === 0) return 'collapsed';

    const expandedCount = nonLeafNodes.filter((node) => node.isOpen).length;

    if (expandedCount === 0) return 'collapsed';
    if (expandedCount === nonLeafNodes.length) return 'expanded';
    return 'mixed';
  }, [treeApi]);

  // Check if a node has any selected descendants
  const hasSelectedDescendant = useCallback(
    (nodeId: string): boolean => {
      if (!treeApi) return false;

      // If the node itself is selected, return false (we only want to check descendants)
      if (isNodeSelected(nodeId)) return false;

      const node = treeApi.get(nodeId);
      if (!node || !node.data.children) return false;

      // Recursive function to check if any descendant is selected
      const checkDescendants = (children: LinksTreesDB[]): boolean => {
        if (!children || !children.length) return false;

        for (const child of children) {
          // Check if this child is selected
          if (child.url && isNodeSelected(child.url)) {
            return true;
          }

          // Check this child's children recursively
          if (
            child.children &&
            Array.isArray(child.children) &&
            checkDescendants(child.children as LinksTreesDB[])
          ) {
            return true;
          }
        }

        return false;
      };

      return checkDescendants(node.data.children as LinksTreesDB[]);
    },
    [treeApi, isNodeSelected],
  );

  // Memoize the context value to prevent unnecessary rerenders
  const contextValue = useMemo(
    () => ({
      treeApi,
      setTreeApi,
      expandAll,
      collapseAll,
      expandNodeParents,
      selectNode,
      toggleNode,
      isNodeSelected,
      isNodeExpanded,
      hasSelectedDescendant,
      getNode,
      getExpandState,
    }),
    [
      treeApi,
      expandAll,
      collapseAll,
      expandNodeParents,
      selectNode,
      toggleNode,
      isNodeSelected,
      isNodeExpanded,
      hasSelectedDescendant,
      getNode,
      getExpandState,
    ],
  );

  return (
    <BrowserTreeContext.Provider value={contextValue}>
      {children}
    </BrowserTreeContext.Provider>
  );
}

export function useBrowserTree(): BrowserTreeContextValue {
  const context = useContext(BrowserTreeContext);

  if (!context) {
    throw new Error('useBrowserTree must be used within a BrowserTreeProvider');
  }

  return context;
}
