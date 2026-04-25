import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const SPOTIFY_CLIENT_ID = Deno.env.get('SPOTIFY_CLIENT_ID')!;
const SPOTIFY_CLIENT_SECRET = Deno.env.get('SPOTIFY_CLIENT_SECRET')!;

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }
  const auth = btoa(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`);
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error('Failed to fetch Spotify token');
  const data = await res.json();
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return cachedToken.value;
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: CORS });
  }

  try {
    // Support both JSON body (from supabase.functions.invoke) and query params
    let query: string | null = null;
    const contentType = req.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const body = await req.json();
      query = body?.q ?? null;
    }
    if (!query) {
      const url = new URL(req.url);
      query = url.searchParams.get('q');
    }
    if (!query) {
      return new Response(JSON.stringify({ error: 'Missing query' }), {
        status: 400,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const token = await getToken();
    const spotifyRes = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=20`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!spotifyRes.ok) throw new Error('Spotify API error');
    const data = await spotifyRes.json();

    const tracks = (data.tracks?.items ?? [])
      .filter((t: any) => t.preview_url !== null)
      .map((t: any) => ({
        trackId: t.id,
        name: t.name,
        artist: t.artists[0]?.name ?? 'Unknown',
        albumArtUrl: t.album.images[1]?.url ?? t.album.images[0]?.url ?? '',
        previewUrl: t.preview_url,
        durationMs: t.duration_ms,
        spotifyUrl: t.external_urls.spotify,
      }));

    return new Response(JSON.stringify({ tracks }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
