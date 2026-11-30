import { createWarRoomProfileHandler } from './handler.mjs';

const mightPulseKey = Deno.env.get('MIGHTPULSE_API_KEY');
if (!mightPulseKey) throw new Error('The own-profile data source must be configured.');

Deno.serve(createWarRoomProfileHandler({
  projectUrl: Deno.env.get('SUPABASE_URL'),
  publishableKey: Deno.env.get('SUPABASE_ANON_KEY'),
  mightPulseKey,
  homePreviewOrigin: 'https://faqu-auth-pilot-20261130.nexus-phalanx-kvk-test.pages.dev',
  additionalHomePreviewOrigin: 'https://phx-home-header-v3-20261130.nexus-phalanx-kvk-test.pages.dev',
}));
