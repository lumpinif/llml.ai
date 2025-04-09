import { supabaseServerClient } from '@llml/supabase/server';
import type { LinksTreeDB, Profile } from '@llml/supabase/types';

export async function getUserLinksTrees({
  user_id,
}: {
  user_id: Profile['id'];
}) {
  const chatIdUrlsMap = new Map<string, string[]>();

  try {
    const supabase = await supabaseServerClient();

    // First, get all user_links_trees entries for this user (for chat mapping)
    const { data: userLinksTrees, error: userLinksTreesError } = await supabase
      .from('user_links_trees')
      .select('*, links_trees(*)')
      .eq('user_id', user_id)
      .order('created_at', { ascending: true });

    if (userLinksTreesError) throw userLinksTreesError;

    // Map chat_ids to URLs
    for (const link of userLinksTrees) {
      if (!chatIdUrlsMap.has(link.chat_id)) {
        chatIdUrlsMap.set(link.chat_id, []);
      }
      chatIdUrlsMap.get(link.chat_id)?.push(link.url);
    }

    // Get all links_trees where user is either creator or last updater in a single query
    const { data: allLinksTrees, error: allLinksTreesError } = await supabase
      .from('links_trees')
      .select('*')
      .or(`user_id.eq.${user_id},last_updated_by.eq.${user_id}`);

    if (allLinksTreesError) throw allLinksTreesError;

    // Use a Map to ensure we only have one tree per URL
    // This is more efficient than using a Set for tracking and a separate array
    const uniqueTreesMap = new Map<string, LinksTreeDB>();

    // Add all trees where user is creator or last updater
    for (const tree of allLinksTrees) {
      uniqueTreesMap.set(tree.url, tree);
    }

    // Convert Map values to array for the return value
    const linksTrees = Array.from(uniqueTreesMap.values());

    return { linksTrees, chatIdUrlsMap };
  } catch (error) {
    console.error('Failed to get links_trees by user from database', error);
    return { linksTrees: [], chatIdUrlsMap: new Map() };
  }
}
