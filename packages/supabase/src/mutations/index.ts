"use server";

import { logger } from "@llml/logger";
import { supabaseServerClient } from "@llml/supabase/server";
import type { TablesUpdate } from "../types";

export async function updateUserProfile(
  userId: string,
  data: TablesUpdate<"profiles">,
) {
  const supabase = await supabaseServerClient();

  try {
    const result = await supabase
      .from("profiles")
      .update(data)
      .eq("id", userId);

    return result;
  } catch (error) {
    logger.error(error);

    throw error;
  }
}
