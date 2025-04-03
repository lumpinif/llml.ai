import type { ArtifactKind } from '@/types/artifact/type';
import type { LinkOptions, LinkPostResponse } from '@llml-browser/types';
import type { DataStreamWriter, JSONValue } from 'ai';
import { browserContentHandler } from '../browser/browser.art.server';

export interface CreateContentCallbackProps {
  id: string;
  url?: string;
  title?: string;
  toolOptions?: LinkOptions | Record<string, unknown>;
  dataStream: DataStreamWriter;
  // session: Session;
}

export interface UpdateContentCallbackProps {
  id: string;
  url?: string;
  title?: string;
  toolOptions?: LinkOptions | Record<string, unknown>;
  dataStream: DataStreamWriter;
  // session: Session;
}

export interface UpdateBrowserSidebarCallbackProps {
  id: string;
  url: string;
  title?: string;
  dataStream: DataStreamWriter;
  toolOptions?: LinkOptions | Record<string, unknown>;
  // session: Session;
}

export type ContentHandler<T = ArtifactKind> = {
  kind: T;
  onUpdateBrowserSidebar?: (
    args: UpdateBrowserSidebarCallbackProps,
  ) => Promise<LinkPostResponse | undefined>;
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
  ) => Promise<LinkPostResponse | undefined>;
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
        // session: args.session,
      });

      if (result?.tree) {
        //save tree to user db
      }

      return result;

      // if (args.session?.user?.id) {
      //   await saveDocument({
      //     id: args.id,
      //     title: args.title,
      //     content: draftContent,
      //     kind: config.kind,
      //     userId: args.session.user.id,
      //   });
      // }
    },
    // onCreateContent: async (args: CreateContentCallbackProps) => {
    //   const draftContent = await config.onCreateContent?.({
    //     id: args.id,
    //     url: args.url,
    //     title: args.title,
    //     dataStream: args.dataStream,
    //     toolOptions: args.toolOptions,
    //     // session: args.session,
    //   });

    //   // if (args.session?.user?.id) {
    //   //   await saveDocument({
    //   //     id: args.id,
    //   //     title: args.title,
    //   //     content: draftContent,
    //   //     kind: config.kind,
    //   //     userId: args.session.user.id,
    //   //   });
    //   // }

    //   return draftContent;
    // },
    // onUpdateContent: async (args: UpdateContentCallbackProps) => {
    //   const draftContent = await config.onUpdateContent?.({
    //     id: args.id,
    //     url: args.url,
    //     title: args.title,
    //     dataStream: args.dataStream,
    //     toolOptions: args.toolOptions,
    //     // session: args.session,
    //   });

    //   // if (args.session?.user?.id) {
    //   //   await saveDocument({
    //   //     id: args.document.id,
    //   //     title: args.document.title,
    //   //     content: draftContent,
    //   //     kind: config.kind,
    //   //     userId: args.session.user.id,
    //   //   });
    //   // }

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
