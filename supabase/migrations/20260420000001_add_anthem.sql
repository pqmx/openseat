-- Add anthem JSONB column to profiles for richer track data
alter table profiles add column if not exists anthem jsonb;
