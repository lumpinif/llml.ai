import { Redis } from "@upstash/redis";

export function createRedisClient() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error(
      "Redis URL and token must be provided in environment variables",
    );
  }

  return new Redis({ url, token });
}
