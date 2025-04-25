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

export type Suggestion = Tables<'suggestion'>;
export type Messages = Tables<'messages'>;
export type Chat = Tables<'chat'>;
export type Profiles = Tables<'profiles'>;
export type Vote = Tables<'vote'>;
export type Document = Tables<'document'>;
export type Attachment = Tables<'attachment'>;
export type UserFavoriteChat = Tables<'user_favorite_chat'>;

export type LinksTreesDB = Tables<'links_trees'>;
export type LinksTreesDBInsert = TablesInsert<'links_trees'>;
export type LinksTreesDBUpdate = TablesUpdate<'links_trees'>;

export type UserLinksTreeDB = Tables<'user_links_trees'>;

export type Price = Tables<'prices'>;
export type Product = Tables<'products'>;
export type Subscription = Tables<'subscriptions'>;
export type Customer = Tables<'customers'>;

export type VisibilityType = Enums<'visibility_type'>;
export type BlockKind = Enums<'block_kind'>;
export type MessageRole = Enums<'message_role'>;

export type PricingPlanInterval = Enums<'pricing_plan_interval'>;
export type PricingType = Enums<'pricing_type'>;
export type SubscriptionStatus = Enums<'subscription_status'>;

export type ChatWithUserFavorite = Chat & {
  user_favorite_chat: UserFavoriteChat[];
};

export interface PriceWithProduct extends Price {
  products: Product | null;
}

export interface SubscriptionWithPriceAndProduct extends Subscription {
  prices: PriceWithProduct | null;
}

export interface UserProfileWithActiveSub extends Profiles {
  subscriptions: SubscriptionWithPriceAndProduct[] | null;
}
