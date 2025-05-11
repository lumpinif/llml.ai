import type { SupabaseClient, User } from '@supabase/supabase-js';
import type {
  Database,
  Enums,
  Tables,
  TablesInsert,
  TablesUpdate,
} from './generated-database.types';

export type TypedSupabaseClient = SupabaseClient<Database>;

export * from './generated-database.types';

export type { User };

export type Suggestions = Tables<'suggestions'>;
export type Messages = Tables<'messages'>;
export type Chats = Tables<'chats'>;
export type Profiles = Tables<'profiles'>;
export type Guests = Tables<'guests'>;
export type Votes = Tables<'votes'>;
export type Documents = Tables<'documents'>;
export type Attachments = Tables<'chat_attachments'>;
export type UserFavoriteChats = Tables<'user_favorite_chats'>;

export type LinksTreesDB = Tables<'links_trees'>;
export type LinksTreesDBInsert = TablesInsert<'links_trees'>;
export type LinksTreesDBUpdate = TablesUpdate<'links_trees'>;

export type UserLinksTreeDB = Tables<'user_links_trees'>;

export type Prices = Tables<'prices'>;
export type Products = Tables<'products'>;
export type Subscriptions = Tables<'subscriptions'>;
export type Customers = Tables<'customers'>;

export type VisibilityType = Enums<'visibility_type'>;
export type BlockKind = Enums<'block_kind'>;
export type MessageRole = Enums<'message_role'>;

export type PricingPlanInterval = Enums<'pricing_plan_interval'>;
export type PricingType = Enums<'pricing_type'>;
export type SubscriptionStatus = Enums<'subscription_status'>;
export type Plans = Enums<'plan_type'>;

export type ChatWithUserFavorite = Chats & {
  user_favorite_chats: UserFavoriteChats[];
};

export interface PriceWithProduct extends Prices {
  products: Products | null;
}

export interface SubscriptionWithPriceAndProduct extends Subscriptions {
  prices: PriceWithProduct | null;
}

export interface UserProfileWithActiveSub extends Profiles {
  subscriptions: SubscriptionWithPriceAndProduct[] | null;
}

/**
 * Interface defining the structure of usage data returned by getUserUsages
 */
export interface Usages {
  plan: Plans;
  daily_message_count: number | null;
  daily_message_reset: string | null;
  daily_pro_model_message_count: number | null;
  daily_pro_model_reset: string | null;
  monthly_llml_read_count: number | null;
  monthly_llml_links_count: number | null;
  monthly_llml_reset: string | null;
  total_message_count: number | null;
  total_pro_model_message_count: number | null;
  total_read_count: number | null;
  total_links_count: number | null;
}
