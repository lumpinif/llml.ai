import type { ArtifactKind } from '@/types/artifact/type';
import type { MapOptions } from '@/types/map/types';
import type { DataStreamWriter, JSONValue } from 'ai';
import { browserDocumentHandler } from '../browser/artifact.server';

export interface CreateDocumentCallbackProps {
  id: string;
  url?: string;
  title?: string;
  toolOptions?: MapOptions | Record<string, unknown>;
  dataStream: DataStreamWriter;
  // session: Session;
}

export interface UpdateDocumentCallbackProps {
  document: Document;
  description: string;
  dataStream: DataStreamWriter;
  // session: Session;
}

export interface DocumentHandler<T = ArtifactKind> {
  kind: T;
  onCreateDocument: (
    args: CreateDocumentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
  onUpdateDocument?: (
    args: UpdateDocumentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
}

export function createDocumentHandler<T extends ArtifactKind>(
  config: DocumentHandler<T>,
): DocumentHandler<T> {
  return {
    kind: config.kind,
    onCreateDocument: async (args: CreateDocumentCallbackProps) => {
      const draftContent = await config.onCreateDocument({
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
    // onUpdateDocument: async (args: UpdateDocumentCallbackProps) => {
    //   const draftContent = await config.onUpdateDocument?.({
    //     document: args.document,
    //     description: args.description,
    //     dataStream: args.dataStream,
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

    //   return;
    // },
  };
}

/*
 * Use this array to define the document handlers for each artifact kind.
 */
export const documentHandlersByArtifactKind: Array<DocumentHandler> = [
  browserDocumentHandler,
];
