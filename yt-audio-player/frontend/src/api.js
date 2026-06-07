export async function searchTracks(query) {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Search failed (${res.status})`);
  }
  const { results } = await res.json();
  return results;
}

export function streamUrlFor(videoId) {
  return `/api/stream/${encodeURIComponent(videoId)}`;
}
