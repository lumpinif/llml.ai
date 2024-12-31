import { RateLimiter } from "@llml/kv";
import type { RateLimitProps } from "@llml/kv/types";
import { headers } from "next/headers";

const rateLimiter = new RateLimiter();

export async function rateLimit({
  actionType,
  identifier,
}: RateLimitProps): Promise<void> {
  const headersList = await headers();
  const ip = headersList.get("x-real-ip") || "127.0.0.1";

  const result = await rateLimiter.limit({
    actionType,
    identifier: identifier ?? ip,
  });

  if (!result.success) {
    throw new Error("Too many requests. Please try again later.");
  }
}
