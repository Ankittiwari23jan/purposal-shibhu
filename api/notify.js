const NTFY_TOPIC = 'vibha-proposal-love-shinu';

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    let payload = {};
    try {
        payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    } catch (err) {
        res.status(400).json({ error: 'Invalid JSON body' });
        return;
    }

    const isYes = payload.response === 'YES';
    const noClickCount = Number.isFinite(Number(payload.noClickCount)) ? Number(payload.noClickCount) : 0;

    const title = isYes ? '💍💖 SHE SAID YES!!!' : '😅 She clicked No...';
    const message = isYes
        ? 'Vibha said YES to your proposal! 🎉🥳💕 Go celebrate!!!'
        : `Vibha clicked No (attempt #${noClickCount}) — but the button ran away! 😜`;
    const priority = isYes ? '5' : '3';
    const tags = isYes ? 'heart_eyes,ring,tada' : 'sweat_smile';

    const ntfyUrl = `https://ntfy.sh/${NTFY_TOPIC}?` + new URLSearchParams({
        title,
        priority,
        tags
    }).toString();

    try {
        const upstream = await fetch(ntfyUrl, {
            method: 'POST',
            body: message
        });

        if (!upstream.ok) {
            const text = await upstream.text().catch(() => '');
            res.status(502).json({ error: 'Upstream ntfy error', status: upstream.status, details: text });
            return;
        }

        res.status(200).json({ ok: true });
    } catch (err) {
        res.status(502).json({ error: 'Failed to reach ntfy.sh' });
    }
};
