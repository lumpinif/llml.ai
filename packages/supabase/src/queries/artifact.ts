import { supabaseServerClient } from '@llml/supabase/server';
import type { LinksTreesDB, Profiles } from '@llml/supabase/types';

export async function getUserLinksTrees({
  user_id,
  chat_id,
}: {
  user_id?: Profiles['id'];
  chat_id?: string;
}) {
  const initialData: LinksTreesDB[] = [];
  const chatIdUrlsMap = new Map<string, string[]>();

  if (!user_id) return { linksTrees: initialData, chatIdUrlsMap };

  try {
    const supabase = await supabaseServerClient();
    let allUserLinksTreesUrls: string[] = [];

    let user_all_links_trees_query = supabase
      .from('links_trees')
      .select('*')
      .eq('user_id', user_id);

    const user_links_trees_query = supabase
      .from('user_links_trees')
      .select('url, chat_id')
      .eq('user_id', user_id);

    if (chat_id) {
      // First get URLs associated with this chat
      user_links_trees_query.eq('chat_id', chat_id);
    }

    const { data: userLinksTreesUrls, error: userLinksTreesUrlsError } =
      await user_links_trees_query;

    if (userLinksTreesUrlsError) {
      console.error(
        'Error fetching user links trees:',
        userLinksTreesUrlsError,
      );
      return { linksTrees: initialData, chatIdUrlsMap };
    }

    if (userLinksTreesUrls?.length) {
      allUserLinksTreesUrls = userLinksTreesUrls.map(
        (item: { url: string; chat_id: string }) => {
          if (chatIdUrlsMap.has(item.chat_id)) {
            const existingUrls = chatIdUrlsMap.get(item.chat_id) || [];
            chatIdUrlsMap.set(item.chat_id, [...existingUrls, item.url]);
          } else {
            chatIdUrlsMap.set(item.chat_id, [item.url]);
          }
          return item.url;
        },
      );
    }

    if (chat_id) {
      user_all_links_trees_query = user_all_links_trees_query.in(
        'url',
        allUserLinksTreesUrls,
      );
    }

    user_all_links_trees_query = user_all_links_trees_query.order(
      'lastUpdated',
      { ascending: false },
    );

    const { data: userLinksTrees, error: userLinksTreesError } =
      await user_all_links_trees_query;

    if (userLinksTreesError) {
      console.error('Error fetching sidebar data:', userLinksTreesError);
      return { linksTrees: initialData, chatIdUrlsMap };
    }

    return { linksTrees: userLinksTrees || initialData, chatIdUrlsMap };
  } catch (error) {
    console.error('Error in fetchSidebarData:', error);
    return { linksTrees: initialData, chatIdUrlsMap };
  }
}
