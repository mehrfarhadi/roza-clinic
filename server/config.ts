export function aiEnabled() {
 return Boolean(process.env.REDIS_URL && process.env.DATABASE_URL && process.env.AI_WORKER_URL && process.env.AI_WORKER_TOKEN);
}
