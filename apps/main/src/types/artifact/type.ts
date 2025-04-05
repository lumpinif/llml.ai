import { browserArtifact } from '@/components/artifact/browser/browser.art.client';
import type { LinkPostSuccessResponse, LinksTree } from '@llml-browser/types';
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

export type ArtifactSidebarItem = Omit<
  Partial<LinkPostSuccessResponse>,
  'tree' | 'status' | 'ancestors'
> &
  Omit<LinksTree, 'children' | 'url'> &
  ({ id: string; url?: string } | { id?: string; url: string }) & {
    duration?: string;
    rootUrl?: string;
    timestamp?: string;
    targetUrl?: string;
    count?: number;
    name?: string;
    contentId?: string;
    icon?: React.ComponentType | string;
    children?: ArtifactSidebarItem[];
    readOnly?: boolean;
  };

// export type BrowserSidebarData = LinkPostSuccessResponse & {
//   name?: string;
//   contentId?: string;
//   readOnly?: boolean;
// };

export interface UIArtifact {
  status: 'streaming' | 'idle';
  title: string;
  contentId: string;
  kind: ArtifactKind;
  content?: string | null | JSONValue;
  markdown?: string | null;
  cleanedHtml?: string | null;
}
