import type { ArtifactKind } from '@/types/artifact/type';
import type { MapOptions } from '@/types/map/types';
import type { DataStreamWriter, JSONValue } from 'ai';
import { browserContentHandler } from '../browser/browser.art.server';

export interface CreateContentCallbackProps {
  id: string;
  url?: string;
  title?: string;
  toolOptions?: MapOptions | Record<string, unknown>;
  dataStream: DataStreamWriter;
  // session: Session;
}

export interface UpdateContentCallbackProps {
  id: string;
  url?: string;
  title?: string;
  toolOptions?: MapOptions | Record<string, unknown>;
  dataStream: DataStreamWriter;
  // session: Session;
}

export type ContentHandler<T = ArtifactKind> = {
  kind: T;
  onCreateContent: (
    args: CreateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined> | Promise<void>;
  onUpdateContent?: (
    args: UpdateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined> | Promise<void>;
};

export interface createContentHandlerProps<T extends ArtifactKind>
  extends ContentHandler<T> {
  onCreateContent: (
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
    onCreateContent: async (args: CreateContentCallbackProps) => {
      const draftContent = await config.onCreateContent({
        id: args.id,
        url: args.url,
        title: args.title,
        dataStream: args.dataStream,
        toolOptions: args.toolOptions,
        // session: args.session,
      });

      // if (args.session?.user?.id) {
      //   await saveDocument({
      //     id: args.id,
      //     title: args.title,
      //     content: draftContent,
      //     kind: config.kind,
      //     userId: args.session.user.id,
      //   });
      // }

      return draftContent;
    },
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
