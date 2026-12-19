-- Inserts that only the backend (service role) performs: remove open insert rules
DROP POLICY IF EXISTS "Anyone can insert payment references" ON public.payment_references;
DROP POLICY IF EXISTS "Employers can insert talent views" ON public.talent_views;
DROP POLICY IF EXISTS "Anyone can submit whitelist requests" ON public.twitter_whitelist_submissions;
DROP POLICY IF EXISTS "Anyone can submit application" ON public.careers_applications;
DROP POLICY IF EXISTS "Anyone can insert submissions" ON public.community_submissions;
DROP POLICY IF EXISTS "Employers can insert their own jobs" ON public.jobs;
DROP POLICY IF EXISTS "Employers can insert their own tasks" ON public.tasks;

-- Open reads replaced by narrow lookup functions below
DROP POLICY IF EXISTS "Anyone can view application counts" ON public.careers_applications;
DROP POLICY IF EXISTS "Anyone can read twitter whitelist" ON public.twitter_whitelist;
DROP POLICY IF EXISTS "Public select to check fingerprint" ON public.ns_quiz_attempts;
DROP POLICY IF EXISTS "Anyone can view treasury" ON public.rei_treasury_wallet;

-- Wallet-bound inserts
DROP POLICY IF EXISTS "Users can insert their own conversations" ON public.chat_conversations;
CREATE POLICY "Users can insert their own conversations" ON public.chat_conversations
  FOR INSERT TO authenticated
  WITH CHECK (wallet_address = (select (current_setting('request.jwt.claims', true))::json ->> 'wallet_address'));

DROP POLICY IF EXISTS "Users can insert own job drafts" ON public.job_drafts;
CREATE POLICY "Users can insert own job drafts" ON public.job_drafts
  FOR INSERT TO authenticated
  WITH CHECK (wallet_address = (select (current_setting('request.jwt.claims', true))::json ->> 'wallet_address'));

DROP POLICY IF EXISTS "Users can insert own task drafts" ON public.task_drafts;
CREATE POLICY "Users can insert own task drafts" ON public.task_drafts
  FOR INSERT TO authenticated
  WITH CHECK (wallet_address = (select (current_setting('request.jwt.claims', true))::json ->> 'wallet_address'));

-- Open sign-up forms: keep public, but validate the row
DROP POLICY IF EXISTS "Anyone can subscribe to reminders" ON public.block_clock_reminders;
CREATE POLICY "Anyone can subscribe to reminders" ON public.block_clock_reminders
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    notified = false
    AND length(email) <= 254
    AND email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  );

DROP POLICY IF EXISTS "Anyone can register interest" ON public.supperclub_interests;
CREATE POLICY "Anyone can register interest" ON public.supperclub_interests
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(email) <= 254
    AND email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  );

DROP POLICY IF EXISTS "Public insert for quiz submissions" ON public.ns_quiz_attempts;
CREATE POLICY "Public insert for quiz submissions" ON public.ns_quiz_attempts
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(device_fingerprint) BETWEEN 1 AND 256
    AND solana_wallet IS NULL
    AND score >= 0 AND score <= 1000
  );

-- Narrow lookups replacing the open reads
CREATE OR REPLACE FUNCTION public.careers_application_counts()
RETURNS TABLE(job_id text, application_count bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT ca.job_id, count(*)::bigint
  FROM public.careers_applications ca
  GROUP BY ca.job_id
$$;

CREATE OR REPLACE FUNCTION public.ns_quiz_has_attempt(p_fingerprint text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.ns_quiz_attempts a
    WHERE a.device_fingerprint = p_fingerprint
  )
$$;

CREATE OR REPLACE FUNCTION public.guest_list_lookup(p_handle text)
RETURNS TABLE(twitter_handle text, verification_type public.verification_type)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT w.twitter_handle, w.verification_type
  FROM public.twitter_whitelist w
  WHERE lower(w.twitter_handle) = lower(btrim(p_handle))
  LIMIT 1
$$;

REVOKE EXECUTE ON FUNCTION public.careers_application_counts() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.ns_quiz_has_attempt(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.guest_list_lookup(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.careers_application_counts() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.ns_quiz_has_attempt(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.guest_list_lookup(text) TO anon, authenticated, service_role;

-- Storage
DROP POLICY IF EXISTS "Service role can manage all storage" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their uploaded files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload contributor files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view portfolio images" ON storage.objects;
CREATE POLICY "Users can view own portfolio files" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'cv-portfolio' AND (storage.foldername(name))[1] = (select auth.uid())::text);