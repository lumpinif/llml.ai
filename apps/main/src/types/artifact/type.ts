import { browserArtifact } from '@/components/artifact/browser/browser.art.client';
import type { LinksTree, Tree } from '@llml-browser/types';
import type { JSONValue } from 'ai';

export const artifactKinds = [
  'browser',
  'text',
  'code',
  'image',
  'sheet',
] as const;

export const artifactDefinitions = [browserArtifact];
export type ArtifactKind = (typeof artifactDefinitions)[number]['kind'];

export type ArtifactSidebarItem = Omit<LinksTree, 'children' | 'url'> &
  ({ id: string; url?: string } | { id?: string; url: string }) & {
    count?: number;
    name?: string;
    contentId?: string;
    icon?: React.ComponentType | string;
    children?: ArtifactSidebarItem[];
    readOnly?: boolean;
  };

// export type ArtifactSidebarItem = BrowserSidebarItem;

export type BrowserSidebarItem = Tree & {
  name?: string;
  contentId?: string;
  readOnly?: boolean;
};

export interface UIArtifact {
  title: string;
  contentId: string;
  kind: ArtifactKind;
  content: string | null | JSONValue;
  status: 'streaming' | 'idle';
}
