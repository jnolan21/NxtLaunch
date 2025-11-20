import Redis from "ioredis";

// const redis = new Redis({
//   host: "127.0.0.1",
//   port: 6379,
// });

export const redis = new Redis({
  host: process.env.REDIS_HOST, // "redis"
  port: Number(process.env.REDIS_PORT || 6379),
});


redis.on("connect", () => console.log("Connected to Redis"));
redis.on("error", (err) => console.error("Redis error", err));

export default redis;
