import type { UIArtifact } from '@/types/artifact/type';
import type { UseChatHelpers } from '@ai-sdk/react';
import type { ReadResponse } from '@llml-browser/types';
import type { Profiles } from '@llml/supabase/types';
import type { JSONValue } from 'ai';
import type { Options } from 'nuqs';
import type { ComponentType, Dispatch, ReactNode, SetStateAction } from 'react';
import type { DataStreamDelta } from '../chat/data-stream-handler';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type ArtifactActionContext<M = any> = {
  content: string;
  handleVersionChange: (type: 'next' | 'prev' | 'toggle' | 'latest') => void;
  currentVersionIndex: number;
  isCurrentVersion: boolean;
  mode: 'edit' | 'diff';
  metadata: M;
  setMetadata: Dispatch<SetStateAction<M>>;
};

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type ArtifactAction<M = any> = {
  icon: ReactNode;
  label?: string;
  description: string;
  onClick?: (context: ArtifactActionContext<M>) => Promise<void> | void;
  isDisabled?: (context: ArtifactActionContext<M>) => boolean;
};

export type ArtifactToolbarContext = {
  appendMessage: UseChatHelpers['append'];
};

export type ArtifactToolbarItem = {
  description: string;
  icon: ReactNode;
  onClick?: (context: ArtifactToolbarContext) => void;
};

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
interface ArtifactContent<M = any> {
  title?: string;
  content?: string | null | JSONValue;
  targetUrl?: string;
  rawHtml?: string | null;
  markdown?: string | null;
  cleanedHtml?: string | null;
  mode?: 'edit' | 'diff';
  isCurrentVersion?: boolean;
  browserView?: 'preview' | 'markdown' | 'metadata' | 'raw';
  currentVersionIndex?: number;
  status: 'streaming' | 'idle';
  // suggestions: Array<Suggestion>;
  onSaveContent?: (updatedContent: string, debounce: boolean) => void;
  isInline?: boolean;
  getDocumentContentById?: (index: number) => string;
  isLoading?: boolean;
  isValidating?: boolean;
  metadata: M;
  setMetadata: Dispatch<SetStateAction<M>>;
  error?: string;
  setBrowserView: (
    value:
      | 'metadata'
      | 'preview'
      | 'markdown'
      | 'raw'
      | ((
          old: 'metadata' | 'preview' | 'markdown' | 'raw',
        ) => 'metadata' | 'preview' | 'markdown' | 'raw' | null)
      | null,
    options?: Options,
  ) => Promise<URLSearchParams>;
  isPreferenceOpen?: boolean;
  openPreference?: () => void;
  userProfile?: Profiles;
  userId?: Profiles['id'];
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
interface InitializeParameters<M = any> {
  documentId: string;
  setMetadata: Dispatch<SetStateAction<M>>;
  setArtifact: Dispatch<SetStateAction<UIArtifact>>;
  targetUrl?: string;
  rawHtml?: string | null;
  markdown?: string | null;
  cleanedHtml?: string | null;
  browserView?: 'preview' | 'markdown' | 'metadata' | 'raw';
  readResponse?: ReadResponse;
  readError?: Error;
  isBusy?: boolean;
  setBrowserView: (
    value:
      | 'metadata'
      | 'preview'
      | 'markdown'
      | 'raw'
      | ((
          old: 'metadata' | 'preview' | 'markdown' | 'raw',
        ) => 'metadata' | 'preview' | 'markdown' | 'raw' | null)
      | null,
    options?: Options,
  ) => Promise<URLSearchParams>;
  setSelectedNode: (
    value: string | ((old: string) => string | null) | null,
    options?: Options,
  ) => Promise<URLSearchParams>;
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type ArtifactConfig<T extends string, M = any, S = any> = {
  kind: T;
  description: string;
  content: ComponentType<ArtifactContent<M>>;
  actions?: Array<ArtifactAction<M>>;
  toolbar?: ArtifactToolbarItem[];
  initialize?: (parameters: InitializeParameters<M>) => void;
  onStreamPart: (args: {
    setMetadata: Dispatch<SetStateAction<M>>;
    setArtifact: Dispatch<SetStateAction<UIArtifact>>;
    streamPart: DataStreamDelta;
    isVisible?: boolean;
    showArtifact?: () => void;
    updateSidebarWithLinksTree?: ({ linksTree }: { linksTree: S }) => void;
    setSelectedNode?: (
      value: string | ((old: string) => string | null) | null,
      options?: Options,
    ) => Promise<URLSearchParams>;
    browserView?: 'preview' | 'markdown' | 'metadata' | 'raw';
    setBrowserView?: (
      value:
        | 'metadata'
        | 'preview'
        | 'markdown'
        | 'raw'
        | ((
            old: 'metadata' | 'preview' | 'markdown' | 'raw',
          ) => 'metadata' | 'preview' | 'markdown' | 'raw' | null)
        | null,
      options?: Options,
    ) => Promise<URLSearchParams>;
  }) => void;
};

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export class Artifact<T extends string, M = any, S = any> {
  readonly kind: T;
  readonly description: string;
  readonly content: ComponentType<ArtifactContent<M>>;
  readonly actions?: Array<ArtifactAction<M>>;
  readonly toolbar?: ArtifactToolbarItem[];
  readonly initialize?: (parameters: InitializeParameters) => void;
  readonly onStreamPart: (args: {
    setMetadata: Dispatch<SetStateAction<M>>;
    setArtifact: Dispatch<SetStateAction<UIArtifact>>;
    streamPart: DataStreamDelta;
    isVisible?: boolean;
    showArtifact?: () => void;
    updateSidebarWithLinksTree?: ({ linksTree }: { linksTree: S }) => void;
    setSelectedNode?: (
      value: string | ((old: string) => string | null) | null,
      options?: Options,
    ) => Promise<URLSearchParams>;
    browserView?: 'preview' | 'markdown' | 'metadata' | 'raw';
    setBrowserView?: (
      value:
        | 'metadata'
        | 'preview'
        | 'markdown'
        | 'raw'
        | ((
            old: 'metadata' | 'preview' | 'markdown' | 'raw',
          ) => 'metadata' | 'preview' | 'markdown' | 'raw' | null)
        | null,
      options?: Options,
    ) => Promise<URLSearchParams>;
  }) => void;

  constructor(config: ArtifactConfig<T, M, S>) {
    this.kind = config.kind;
    this.description = config.description;
    this.content = config.content;
    this.actions = config.actions || [];
    this.toolbar = config.toolbar || [];
    this.initialize = config.initialize || (async () => ({}));
    this.onStreamPart = config.onStreamPart;
  }
}
