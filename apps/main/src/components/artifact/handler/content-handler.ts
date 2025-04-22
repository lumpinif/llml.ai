import type { ArtifactKind } from '@/types/artifact/type';
import {
  createLinksTree,
  prepareLinksTreeForDB,
} from '@/utils/artifact/llml.links.helper';
import type {
  LinksOptions,
  LinksPostResponse,
  ReadOptions,
  ReadPostResponse,
} from '@llml-browser/types';
import { saveLinksTree } from '@llml/supabase/mutations';
import type { LinksTreesDB } from '@llml/supabase/types';
import type { DataStreamWriter, JSONValue } from 'ai';
import { browserContentHandler } from '../browser/browser.art.server';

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
  toolOptions?: LinksOptions | ReadOptions | Record<string, unknown>;
  user_id?: string;
  chat_id: string;
  is_guest?: boolean;
}

export type ContentHandler<T = ArtifactKind> = {
  kind: T;
  onLinksPostResponse?: (
    args: UpdateBrowserSidebarCallbackProps,
  ) => Promise<LinksPostResponse | undefined>;
  onReadPostResponse?: (
    args: UpdateBrowserSidebarCallbackProps,
  ) => Promise<ReadPostResponse | undefined>;
  onCreateContent?: (
    args: CreateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
  onUpdateContent?: (
    args: UpdateContentCallbackProps,
  ) => Promise<string | JSONValue | undefined>;
};

export interface createContentHandlerProps<T extends ArtifactKind>
  extends ContentHandler<T> {
  onLinksPostResponse?: (
    args: UpdateBrowserSidebarCallbackProps,
  ) => Promise<LinksPostResponse | undefined>;
  onReadPostResponse?: (
    args: UpdateBrowserSidebarCallbackProps,
  ) => Promise<ReadPostResponse | undefined>;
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
    onLinksPostResponse: async (args: UpdateBrowserSidebarCallbackProps) => {
      const {
        id,
        url,
        title,
        user_id,
        chat_id,
        dataStream,
        toolOptions,
        is_guest,
      } = args;

      const result = await config.onLinksPostResponse?.({
        id,
        url,
        title,
        user_id,
        chat_id,
        dataStream,
        toolOptions,
      });

      try {
        if (result?.status === 'success' && user_id) {
          const linksTree = result.tree;

          const linksTreeForDB = prepareLinksTreeForDB({
            tree: linksTree,
            user_id: user_id,
          });

          // save linksTree to the db
          if (linksTreeForDB && !is_guest) {
            await saveLinksTree({
              chat_id,
              user_id,
              linksTreeForDB,
              dataStream,
              rootUrl: linksTreeForDB.url,
              links_holistic: true,
            });
          }

          // stream the saved links tree to browser sidebar
          dataStream.writeData({
            id,
            chat_id,
            user_id,
            is_guest: is_guest || false,
            url: result.targetUrl,
            type: 'browser-sidebar',
            links_trees: linksTreeForDB as unknown as JSONValue,
          });
        }
      } catch (error) {
        console.error('Error saving new links tree:', error);
      }

      // After successful save, trigger a revalidation to get the latest data
      return result;
    },
    onReadPostResponse: async (args: UpdateBrowserSidebarCallbackProps) => {
      const {
        id,
        url,
        title,
        user_id,
        chat_id,
        dataStream,
        toolOptions,
        is_guest,
      } = args;

      const result = await config.onReadPostResponse?.({
        id,
        url,
        title,
        user_id,
        chat_id,
        dataStream,
        toolOptions,
      });

      try {
        if (result && typeof result === 'object' && result.success && user_id) {
          // Use the fresh readResponse to create the new tree
          const newTree = createLinksTree({
            url: url,
            readResponse: result,
          });

          const linksTreeForDB = prepareLinksTreeForDB({
            tree: newTree,
            user_id,
          }) as LinksTreesDB;

          if (is_guest) {
            // no user_id overwrite existing tree
            dataStream.writeData({
              id,
              chat_id,
              user_id,
              is_guest: true,
              url: url,
              type: 'browser-sidebar',
              links_trees: linksTreeForDB as unknown as JSONValue,
            });

            return;
          }

          if (linksTreeForDB) {
            const { data: mergedTree, error } = await saveLinksTree({
              user_id,
              chat_id,
              linksTreeForDB,
              rootUrl: linksTreeForDB.url,
              mergingWithExistingTree: true,
              targetUrl: url,
            });

            if (mergedTree && !error) {
              // stream the saved links tree to browser sidebar
              dataStream.writeData({
                id,
                chat_id,
                user_id,
                is_guest: false,
                url: url,
                type: 'browser-sidebar',
                links_trees: mergedTree as unknown as JSONValue,
              });
            }
          }
        }
      } catch (error) {
        console.error('Error saving new links tree:', error);
      }
      return result;
    },
  };
}

/*
 * Use this array to define the document handlers for each artifact kind.
 */
export const contentHandlersByArtifactKind: Array<ContentHandler> = [
  browserContentHandler,
];
