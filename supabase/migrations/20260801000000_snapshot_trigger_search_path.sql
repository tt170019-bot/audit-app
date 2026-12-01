-- Pin search_path on the SECURITY DEFINER revision-snapshot trigger function.
--
-- A SECURITY DEFINER function runs with its owner's privileges. Without a
-- fixed search_path, the unqualified `template_revisions` inside it is
-- resolved against the caller's search_path, which is what Supabase's
-- database linter flags as "function_search_path_mutable". Pinning it to
-- `public` removes that ambiguity. Behaviour is otherwise unchanged.
-- Run this once in the Supabase SQL Editor (or `supabase db push`).

alter function public.snapshot_template_revision() set search_path = public;
