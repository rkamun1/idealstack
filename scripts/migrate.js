/* eslint-disable @typescript-eslint/no-require-imports */

const fs = require("node:fs");
const path = require("node:path");
const { Client } = require("pg");

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");

  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local was not found");
  }

  const envFile = fs.readFileSync(envPath, "utf8");

  envFile.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      return;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      return;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  });
}

async function tableExists(client) {
  const result = await client.query(
    "select to_regclass('public.idea_stack_ideas') as table_name",
  );

  return Boolean(result.rows[0]?.table_name);
}

async function migrate() {
  console.log("Starting IdeaStack database migration...");

  loadEnvLocal();

  const connectionString = process.env.SUPABASE_DATABASE_URL;

  if (!connectionString) {
    throw new Error("SUPABASE_DATABASE_URL is not set in .env.local");
  }

  const client = new Client({
    connectionString,
    ssl: {
      rejectUnauthorized: false,
    },
  });

  await client.connect();

  try {
    const existedBefore = await tableExists(client);

    await client.query("begin");
    await client.query("create extension if not exists pgcrypto");
    await client.query(`
      create table if not exists public.idea_stack_ideas (
        id uuid primary key default gen_random_uuid(),
        idea_name text not null,
        target_user text not null,
        problem text not null,
        first_feature text not null,
        notes text,
        is_ready_to_build boolean not null default false,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )
    `);
    await client.query(`
      create or replace function public.set_idea_stack_updated_at()
      returns trigger
      language plpgsql
      as $$
      begin
        new.updated_at = now();
        return new;
      end;
      $$
    `);
    await client.query(
      "drop trigger if exists set_idea_stack_updated_at on public.idea_stack_ideas",
    );
    await client.query(`
      create trigger set_idea_stack_updated_at
      before update on public.idea_stack_ideas
      for each row
      execute function public.set_idea_stack_updated_at()
    `);
    await client.query(`
      create unique index if not exists idea_stack_single_ready_to_build
      on public.idea_stack_ideas ((is_ready_to_build))
      where is_ready_to_build = true
    `);
    await client.query(
      "alter table public.idea_stack_ideas enable row level security",
    );
    await client.query("grant usage on schema public to anon, authenticated");
    await client.query(
      "grant select, insert, update on public.idea_stack_ideas to anon, authenticated",
    );
    await client.query(`
      do $$
      begin
        if not exists (
          select 1 from pg_policies
          where schemaname = 'public'
            and tablename = 'idea_stack_ideas'
            and policyname = 'Allow public read idea stack ideas'
        ) then
          create policy "Allow public read idea stack ideas"
          on public.idea_stack_ideas
          for select
          using (true);
        end if;

        if not exists (
          select 1 from pg_policies
          where schemaname = 'public'
            and tablename = 'idea_stack_ideas'
            and policyname = 'Allow public insert idea stack ideas'
        ) then
          create policy "Allow public insert idea stack ideas"
          on public.idea_stack_ideas
          for insert
          with check (true);
        end if;

        if not exists (
          select 1 from pg_policies
          where schemaname = 'public'
            and tablename = 'idea_stack_ideas'
            and policyname = 'Allow public update idea stack ideas'
        ) then
          create policy "Allow public update idea stack ideas"
          on public.idea_stack_ideas
          for update
          using (true)
          with check (true);
        end if;
      end $$;
    `);
    await client.query("commit");

    if (existedBefore) {
      console.log("Table public.idea_stack_ideas already exists.");
    } else {
      console.log("Table public.idea_stack_ideas created successfully.");
    }

    console.log("IdeaStack database migration completed successfully.");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    await client.end();
  }
}

migrate().catch((error) => {
  console.error("IdeaStack database migration failed.");
  console.error(error);
  process.exit(1);
});
