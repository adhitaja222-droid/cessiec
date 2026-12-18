// Cloudflare Pages Function: /api/discord-asset
// Converts any album artwork URL into a Discord Gateway asset (mp:attachments/...)
// using your Discord Bot so ALL CessieC users get real album art safely.

export async function onRequestPost({ request, env }) {
  try {
    const { url } = await request.json();
    if (!url || typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
      return Response.json({ error: 'Invalid artwork url' }, { status: 400 });
    }

    const appId = env.DISCORD_APP_ID || '1583414723599269908';
    const botToken = env.DISCORD_BOT_TOKEN;
    const channelId = env.DISCORD_CHANNEL_ID;
    if (!botToken || !channelId) {
      return Response.json({ error: 'DISCORD_BOT_TOKEN or DISCORD_CHANNEL_ID not configured' }, { status: 500 });
    }

    const imgRes = await fetch(url);
    if (!imgRes.ok) {
      return Response.json({ error: 'Failed to fetch artwork' }, { status: 502 });
    }
    const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
    const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
    const blob = await imgRes.blob();

    const form = new FormData();
    form.append('files[0]', blob, `cover.${ext}`);

    const msgRes = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${botToken}`,
      },
      body: form,
    });

    if (!msgRes.ok) {
      const txt = await msgRes.text().catch(() => '');
      return Response.json({ error: 'Discord upload failed', status: msgRes.status, detail: txt }, { status: 502 });
    }

    const msgData = await msgRes.json();
    const att = msgData?.attachments?.[0];
    const attUrl = att?.proxy_url || att?.url || '';
    const m = attUrl.match(/\/attachments\/(\d+\/\d+\/[^?]+)/);
    if (!m) {
      return Response.json({ error: 'No attachment path returned' }, { status: 502 });
    }

    const externalAsset = `mp:attachments/${m[1]}`;
    return Response.json(
      { externalAsset, appId },
      { headers: { 'Cache-Control': 'public, max-age=86400' } },
    );
  } catch (e) {
    return Response.json({ error: String(e?.message || e) }, { status: 500 });
  }
}
