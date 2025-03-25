import { browserArtifact } from '@/components/artifact/browser/browser.art.client';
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

export type ArtifactSidebarItem = {
  name: string;
  contentId?: string;
  icon?: React.ComponentType;
  children?: ArtifactSidebarItem[];
  readOnly?: boolean;
} & ({ id: string; url?: string } | { id?: string; url: string });

export interface UIArtifact {
  title: string;
  contentId: string;
  kind: ArtifactKind;
  content: string | null | JSONValue;
  isVisible: boolean;
  status: 'streaming' | 'idle';
}
