"server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";
import { getProfileQuery } from ".";
import { supabaseServerClient } from "../clients/server";

export const getUser = cache(async () => {
  const supabase = await supabaseServerClient();
  return supabase.auth.getUser();
});

export const getUserProfile = cache(async () => {
  const {
    data: { user },
  } = await getUser();

  if (!user?.id) return null;

  const supabase = await supabaseServerClient();

  // Call the function returned by unstable_cache immediately
  return unstable_cache(
    () => getProfileQuery(supabase, user.id),
    ["profile", user.id],
    { tags: [`profile_${user.id}`], revalidate: 180 },
  )(); // Call the function to get the actual profile data
});
