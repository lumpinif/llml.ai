'use server';

import { authActionClient } from '@/actions/safe-action';
import { updateUserProfile } from '@llml/supabase/mutations';
import { profilesUpdateSchema } from '@llml/supabase/schemas';

export const updateUserAction = authActionClient
  .schema(profilesUpdateSchema)
  .metadata({
    name: 'update-user',
  })
  .action(async ({ parsedInput: input, ctx: { user, ratelimit } }) => {
    // console.log("🚀 ~ .action ~ ratelimit remaining:", ratelimit.remaining);
    const result = await updateUserProfile(user.id, input);
    return result;
  });
