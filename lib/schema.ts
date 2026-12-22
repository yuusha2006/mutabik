const both = (...names: string[]) =>
  names.flatMap((n) => [`${n}_tr text not null default ''`, `${n}_en text not null default ''`]).join(", ");

export const schema = [
  `create table users (id serial primary key, username text unique not null, password_hash text not null)`,
  `create table login_attempts (id serial primary key, ip_hash text not null, created_at timestamptz not null default now())`,
  `create table questions (id serial primary key, sort int not null default 0, ${both("question", "answer")})`,
  `create table assistant_uses (id serial primary key, ip_hash text not null, created_at timestamptz not null default now())`,
  `create table settings (key text primary key, value text not null default '')`,
  `create table pages (id serial primary key, key text unique not null, sort int not null default 0,
    ${both("nav", "title", "intro", "body")}, image text not null default '')`,
  `create table services (id serial primary key, kind text not null default 'feature', sort int not null default 0,
    ${both("title", "summary", "body")}, image text not null default '')`,
  `create table team (id serial primary key, name text not null default '', sort int not null default 0,
    ${both("role", "bio")}, image text not null default '')`,
  `create table gallery (id serial primary key, kind text not null default 'photo', sort int not null default 0,
    ${both("title", "description")}, image text not null default '', video text not null default '')`,
  `create table articles (id serial primary key, ${both("title", "slug", "excerpt", "body", "category", "tags")},
    image text not null default '', published boolean not null default true, created_at timestamptz not null default now())`,
  `create table demo (id serial primary key, sort int not null default 0, speaker text not null default '',
    ${both("line", "outcome")})`,
  `create table messages (id serial primary key, name text not null, email text not null, message text not null,
    ip_hash text not null, is_read boolean not null default false, created_at timestamptz not null default now())`,
];
