import {sqliteTable,text,integer,primaryKey} from 'drizzle-orm/sqlite-core';
export const accounts=sqliteTable('accounts',{
 id:text('id').primaryKey(), email:text('email').notNull(), nickname:text('nickname').notNull(), portfolio:text('portfolio').notNull(), createdAt:integer('created_at').notNull(), version:integer('version').notNull().default(0)
});
export const posts=sqliteTable('posts',{
 id:text('id').primaryKey(), userId:text('user_id').notNull(), nickname:text('nickname').notNull(), body:text('body').notNull(), topic:text('topic').notNull(), createdAt:integer('created_at').notNull(), hidden:integer('hidden').notNull().default(0)
});
export const reports=sqliteTable('reports',{postId:text('post_id').notNull(),userId:text('user_id').notNull() },t=>[primaryKey({columns:[t.postId,t.userId]})]);

export const credentials=sqliteTable('credentials',{
 email:text('email').primaryKey(),accountId:text('account_id').notNull().unique(),salt:text('salt').notNull(),passwordHash:text('password_hash').notNull(),createdAt:integer('created_at').notNull()
});
export const sessions=sqliteTable('sessions',{
 tokenHash:text('token_hash').primaryKey(),accountId:text('account_id').notNull(),expiresAt:integer('expires_at').notNull()
});
export const loginLimits=sqliteTable('login_limits',{
 key:text('key').primaryKey(),attempts:integer('attempts').notNull(),expiresAt:integer('expires_at').notNull()
});
