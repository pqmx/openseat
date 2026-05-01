import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const GOOGLE_MAPS_API_KEY = Deno.env.get('GOOGLE_MAPS_API_KEY')!;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: CORS });
  }

  try {
    const { input, sessionToken } = await req.json();

    if (!input || typeof input !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing input' }), {
        status: 400,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const params = new URLSearchParams({
      input,
      key: GOOGLE_MAPS_API_KEY,
      // Restrict results around UCLA / Westwood campus (~3 km radius)
      location: '34.0689,-118.4452',
      radius: '3000',
      strictbounds: 'true',
    });
    if (sessionToken) params.set('sessiontoken', sessionToken);

    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params}`;
    console.log('[places-autocomplete] key present:', !!GOOGLE_MAPS_API_KEY, 'key length:', GOOGLE_MAPS_API_KEY?.length);
    console.log('[places-autocomplete] request url (without key):', url.replace(GOOGLE_MAPS_API_KEY, '***'));

    const res = await fetch(url);
    const data = await res.json();

    console.log('[places-autocomplete] google response status:', data.status, 'error:', data.error_message);

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return new Response(
        JSON.stringify({ error: data.error_message ?? data.status }),
        { status: 502, headers: { ...CORS, 'Content-Type': 'application/json' } },
      );
    }

    const predictions = (data.predictions ?? []).map((p: any) => ({
      placeId: p.place_id,
      mainText: p.structured_formatting?.main_text ?? p.description,
      secondaryText: p.structured_formatting?.secondary_text ?? '',
    }));

    return new Response(JSON.stringify({ predictions }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
