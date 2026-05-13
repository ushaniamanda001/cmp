// Accepts a full YouTube URL (watch?v=, youtu.be/, embed/) or a bare 11-char ID.
// Returns null when no recognisable ID is present.
export const parseYouTubeId = (input: string | null | undefined): string | null => {
  if (!input) return null;
  const s = input.trim();
  if (!s) return null;
  // Bare 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m) return m[1];
  }
  return null;
};

export const youTubeEmbedSrc = (id: string): string =>
  // youtube-nocookie reduces tracking; rel=0 + modestbranding hide most YT branding;
  // the player still shows YouTube watermark but never exposes the raw URL as text.
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
