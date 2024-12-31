import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database, Tables } from "./database.types";

export type TypedSupabaseClient = SupabaseClient<Database>;

export * from "./database.types";

export type Profile = Tables<"profiles">;

export type { User };
