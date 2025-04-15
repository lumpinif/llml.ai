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

export interface UIArtifact {
  status: 'streaming' | 'idle';
  title?: string;
  contentId: string;
  kind: ArtifactKind;
  targetUrl?: string;
  rawHtml?: string | null;
  content?: string | null | JSONValue;
  markdown?: string | null;
  cleanedHtml?: string | null;
  view?: 'preview' | 'markdown' | 'metadata' | 'raw';
  isIframeAllowed?: boolean;
  error?: string;
}
