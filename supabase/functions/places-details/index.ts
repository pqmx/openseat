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
    const { placeId, sessionToken } = await req.json();

    if (!placeId || typeof placeId !== 'string') {
      return new Response(JSON.stringify({ error: 'Missing placeId' }), {
        status: 400,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const params = new URLSearchParams({
      place_id: placeId,
      fields: 'name,formatted_address,geometry',
      key: GOOGLE_MAPS_API_KEY,
    });
    if (sessionToken) params.set('sessiontoken', sessionToken);

    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/details/json?${params}`,
    );
    const data = await res.json();

    if (data.status !== 'OK') {
      return new Response(
        JSON.stringify({ error: data.error_message ?? data.status }),
        { status: 502, headers: { ...CORS, 'Content-Type': 'application/json' } },
      );
    }

    const result = data.result;
    return new Response(
      JSON.stringify({
        name: result.name,
        address: result.formatted_address,
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
      }),
      { headers: { ...CORS, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
