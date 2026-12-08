import { Queue } from 'bullmq';
import { drizzle } from 'drizzle-orm/postgres-js';
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import IORedis from 'ioredis';
import postgres from 'postgres';

export const jobs = pgTable('preview_job', {
 id:uuid('id').primaryKey(),
 service:text('service').notNull(),
 state:text('state').notNull(),
 createdAt:timestamp('created_at',{withTimezone:true}).defaultNow().notNull(),
});

export const queueName = 'roza-previews';
export type PhotoJob = { photo:string; service:string };

export function connection(worker=false) {
 return new IORedis(process.env.REDIS_URL!,{maxRetriesPerRequest:worker?null:1});
}

let infra: ReturnType<typeof connect> | undefined;
function connect() {
 const redis=connection();
 return {redis,queue:new Queue<PhotoJob,string>(queueName,{connection:redis}),db:drizzle(postgres(process.env.DATABASE_URL!))};
}
export function infrastructure() { return infra ??= connect(); }
