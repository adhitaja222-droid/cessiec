const SUPABASE_URL = 'https://gqangjaayanavdwowtao.supabase.co';
const SUPABASE_KEY = 'sb_publishable_uqndUz-oIJbcNdoh4SBEsg_YX-_Da1O';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const hdThumb = (u) => {
  if (!u) return '';
  if (/googleusercontent\.com|ggpht\.com/i.test(u)) {
    return u.replace(/=w\d+-h\d+[^/?#]*/i, '=w800-h800-l90-rj').replace(/=s\d+[^/?#]*/i, '=s800');
  }
  return u;
};

export async function onRequestGet({ params, request }) {
  const id = String(params?.id || '').trim();
  const origin = new URL(request.url).origin;
  const appLogo = `${origin}/icon.png`;

  let title = 'CessieC Playlist';
  let description = 'Play now in the CessieC app';
  let cover = appLogo;
  let tracks = [];
  let owner = '';
  let collage = [];
  let row = null;

  if (id) {
    try {
      const api = `${SUPABASE_URL}/storage/v1/object/public/cessiec-media/shares/${encodeURIComponent(id)}.json`;
      const res = await fetch(api);
      if (res.ok) {
        row = await res.json();
        if (row && typeof row === 'object') {
          title = row.title || title;
          tracks = Array.isArray(row.tracks) ? row.tracks : [];
          owner = row.username || '';
          const firstThumb = tracks.find((t) => t && t.thumb)?.thumb;
          cover = hdThumb(row.cover_url || firstThumb) || appLogo;
          if (!row.has_custom_cover) {
            const seen = new Set();
            for (const t of tracks) {
              const u = hdThumb(t && t.thumb);
              if (u && !seen.has(u)) {
                seen.add(u);
                collage.push(u);
                if (collage.length === 4) break;
              }
            }
          }
          const parts = ['Playlist', owner || 'CessieC', `${tracks.length} songs`].filter(Boolean);
          description = parts.join(' • ');
        }
      }
    } catch {}
  }

  const deepLink = `cessiec://s/${encodeURIComponent(id)}`;
  const shareUrl = `${origin}/p/${encodeURIComponent(id)}`;

  const tracksHtml = tracks
    .slice(0, 12)
    .map(
      (t, i) => `
      <div class="track">
        <span class="idx">${i + 1}</span>
        ${t.thumb ? `<img class="tcover" src="${esc(t.thumb)}" alt="" />` : '<div class="tcover"></div>'}
        <div class="tinfo">
          <div class="ttitle">${esc(t.title || 'Unknown')}</div>
          <div class="tartist">${esc(t.artist || '')}</div>
        </div>
      </div>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)} — CessieC</title>
  <link rel="icon" type="image/png" href="${esc(appLogo)}" />
  <link rel="apple-touch-icon" href="${esc(appLogo)}" />
  <meta name="theme-color" content="#111115" />

  <meta property="og:type" content="music.playlist" />
  <meta property="og:site_name" content="CessieC" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${esc(cover)}" />
  <meta property="og:image:width" content="800" />
  <meta property="og:image:height" content="800" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:url" content="${esc(shareUrl)}" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(cover)}" />

  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0e0e12; color: #f5f5f7;
      min-height: 100vh; display: flex; justify-content: center; padding: 24px 16px;
    }
    .card {
      width: 100%; max-width: 440px; background: #18181f;
      border-radius: 24px; padding: 24px; border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 20px 60px rgba(0,0,0,0.45);
    }
    .brand { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
    .brand img { width: 28px; height: 28px; border-radius: 8px; }
    .brand span { font-weight: 800; font-size: 15px; letter-spacing: -0.2px; }
    .cover {
      width: 100%; aspect-ratio: 1; border-radius: 16px; object-fit: cover;
      background: #23232d; margin-bottom: 18px;
    }
    .collage {
      width: 100%; aspect-ratio: 1; border-radius: 16px; overflow: hidden;
      display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;
      margin-bottom: 18px; background: #23232d;
    }
    .collage img { width: 100%; height: 100%; object-fit: cover; display: block; }
    h1 { font-size: 24px; font-weight: 800; margin-bottom: 6px; }
    .sub { color: #a1a1aa; font-size: 14px; margin-bottom: 20px; }
    .btn {
      display: block; width: 100%; text-align: center; text-decoration: none;
      padding: 14px 18px; border-radius: 14px; font-weight: 700; font-size: 15px;
      margin-bottom: 10px;
    }
    .btn-primary { background: #ffffff; color: #111115; }
    .btn-secondary { background: rgba(255,255,255,0.08); color: #f5f5f7; }
    .tracks { margin-top: 18px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 12px; }
    .track { display: flex; align-items: center; gap: 10px; padding: 8px 0; }
    .idx { width: 18px; color: #71717a; font-size: 12px; text-align: center; }
    .tcover { width: 40px; height: 40px; border-radius: 6px; object-fit: cover; background: #262630; flex-shrink: 0; }
    .tinfo { min-width: 0; flex: 1; }
    .ttitle { font-size: 14px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tartist { font-size: 12px; color: #a1a1aa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">
      <img src="${esc(appLogo)}" alt="CessieC" />
      <span>Play now in the CessieC app</span>
    </div>
    ${!row?.has_custom_cover && collage.length === 4 ? `<div class="collage">${collage.map(u => `<img src="${esc(u)}" alt="" />`).join('')}</div>` : `<img class="cover" src="${esc(cover)}" alt="${esc(title)}" />`}
    <h1>${esc(title)}</h1>
    <div class="sub">${esc(description)}</div>
    <a class="btn btn-primary" href="${esc(deepLink)}">Buka di CessieC</a>
    <a class="btn btn-secondary" href="${esc(origin)}/">Download CessieC APK</a>
    ${tracksHtml ? `<div class="tracks">${tracksHtml}</div>` : ''}
  </div>
  <script>
    setTimeout(function () { window.location.href = ${JSON.stringify(deepLink)}; }, 350);
  </script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=60',
    },
  });
}
