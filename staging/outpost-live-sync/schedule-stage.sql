-- Run only after a successful authenticated quota probe and staging smoke test.
-- Named so the specific staging job can be paused independently.
select cron.schedule('phx-outpost-live-stage-v1', '5 */2 * * *', $job$
  select net.http_post(
    url := 'https://hcjrdofkdkasznywvcxo.supabase.co/functions/v1/phx-outpost-live-stage-v1',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-phalanx-outpost-action', 'sync',
      'x-phalanx-cron-auth', (select decrypted_secret from vault.decrypted_secrets where name = 'PHALANX_CRON_AUTH')
    ),
    timeout_milliseconds := 55000
  );
$job$);
