import type { ArtifactKind } from '@/types/artifact/type';
import type { LinksOptions, LinksPostResponse } from '@llml-browser/types';
import type { User } from '@llml/supabase/types';
import type { DataStreamWriter, JSONValue } from 'ai';
import { browserContentHandler } from '../browser/browser.art.server';

//TODO: UPDATE @llml-browser/types
//TODO: REIMPLEMENT THE DATA PERSISTANCE WITH NEW TYPES FROM @llml-browser/types

export interface CreateContentCallbackProps {
  id: string;
  url?: string;
  title?: string;
  toolOptions?: LinksOptions | Record<string, unknown>;
  dataStream: DataStreamWriter;
}

export interface UpdateContentCallbackProps {
  id: string;
  url?: string;
  title?: string;
  toolOptions?: LinksOptions | Record<string, unknown>;
  dataStream: DataStreamWriter;
}

export interface UpdateBrowserSidebarCallbackProps {
  id: string;
  url: string;
  title?: string;
  dataStream: DataStreamWriter;
  toolOptions?: LinksOptions | Record<string, unknown>;
  user?: User | null;
  chatId?: string;
}

export type ContentHandler<T = ArtifactKind> = {
  kind: T;
  onUpdateBrowserSidebar?: (
    args: UpdateBrowserSidebarCallbackProps,
  ) => Promise<LinksPostResponse | undefined>;
  onCreateContent?: (
    args: CreateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
  onUpdateContent?: (
    args: UpdateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
};

export interface createContentHandlerProps<T extends ArtifactKind>
  extends ContentHandler<T> {
  onUpdateBrowserSidebar?: (
    args: UpdateBrowserSidebarCallbackProps,
  ) => Promise<LinksPostResponse | undefined>;
  onCreateContent?: (
    params: CreateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
  onUpdateContent?: (
    params: UpdateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
}

export function createContentHandler<T extends ArtifactKind>(
  config: createContentHandlerProps<T>,
): ContentHandler<T> {
  return {
    kind: config.kind,
    onUpdateBrowserSidebar: async (args: UpdateBrowserSidebarCallbackProps) => {
      const result = await config.onUpdateBrowserSidebar?.({
        id: args.id,
        url: args.url,
        title: args.title,
        dataStream: args.dataStream,
        toolOptions: args.toolOptions,
        user: args.user,
        chatId: args.chatId,
      });

      // TODO: CREATE TABLE FOR STORING CONTENT TOO, E.G., markdown, metadata,...

      return result;
    },
    // onCreateContent: async (args: CreateContentCallbackProps) => {
    //   const draftContent = await config.onCreateContent?.({
    //     id: args.id,
    //     url: args.url,
    //     title: args.title,
    //     dataStream: args.dataStream,
    //     toolOptions: args.toolOptions,
    //   });

    //   return draftContent;
    // },
    // onUpdateContent: async (args: UpdateContentCallbackProps) => {
    //   const draftContent = await config.onUpdateContent?.({
    //     id: args.id,
    //     url: args.url,
    //     title: args.title,
    //     dataStream: args.dataStream,
    //     toolOptions: args.toolOptions,
    //   });

    //   return draftContent;
    // },
  };
}

/*
 * Use this array to define the document handlers for each artifact kind.
 */
export const contentHandlersByArtifactKind: Array<ContentHandler> = [
  browserContentHandler,
];
