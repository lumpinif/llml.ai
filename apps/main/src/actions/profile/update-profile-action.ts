'use server';

import { authActionClient } from '@/actions/safe-action';
import { updateUserProfile } from '@llml/supabase/mutations';
import { profileUpdateSchema } from '@llml/supabase/schemas';

export const updateUserAction = authActionClient
  .schema(profileUpdateSchema)
  .metadata({
    name: 'update-user',
  })
  .action(async ({ parsedInput: input, ctx: { user, ratelimit } }) => {
    // console.log("🚀 ~ .action ~ ratelimit remaining:", ratelimit.remaining);
    const result = await updateUserProfile(user.id, input);
    return result;
  });
