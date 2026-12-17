// Vercel serverless function: đọc 2 Database trong Notion và trả về JSON cho trang web.
// Cần biến môi trường NOTION_TOKEN (mã Integration của Notion). Không bao giờ đưa mã này vào index.html.

const NOTION_VERSION = '2025-09-03';
// ID data source của 2 Database (có thể đổi bằng biến môi trường nếu tạo Database mới)
const BRANDS_DS = process.env.BRANDS_DS || '4391c1bf-3b01-81a4-97f8-000bd704fffd';
const ITEMS_DS = process.env.ITEMS_DS || '4391c1bf-3b01-81ed-9cca-000b56cec8ac';

const clean = id => String(id || '').replace(/-/g, '').toLowerCase();
const text = p => {
  if (!p) return '';
  const arr = p.title || p.rich_text;
  if (Array.isArray(arr)) return arr.map(t => t.plain_text || '').join('').trim();
  return '';
};
const sel = p => (p && p.select && p.select.name) || '';
const multi = p => ((p && p.multi_select) || []).map(o => o.name);
const url = p => (p && typeof p.url === 'string' && p.url.startsWith('https://')) ? p.url : null;
const num = p => (p && typeof p.number === 'number') ? p.number : 999;
const rel = p => ((p && p.relation) || []).map(r => clean(r.id));

async function queryAll(dsId, token) {
  const rows = [];
  let cursor;
  do {
    const body = {
      page_size: 100,
      filter: { property: 'Hiển thị trên web', checkbox: { equals: true } },
      sorts: [{ property: 'Thứ tự', direction: 'ascending' }],
    };
    if (cursor) body.start_cursor = cursor;
    const r = await fetch(`https://api.notion.com/v1/data_sources/${dsId}/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    if (!r.ok) {
      const msg = await r.text();
      throw new Error(`Notion ${r.status}: ${msg.slice(0, 300)}`);
    }
    const j = await r.json();
    rows.push(...j.results);
    cursor = j.has_more ? j.next_cursor : null;
  } while (cursor);
  return rows;
}

module.exports = async (req, res) => {
  const token = process.env.NOTION_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'Chưa cài NOTION_TOKEN trên Vercel' });
    return;
  }
  try {
    const [b, i] = await Promise.all([queryAll(BRANDS_DS, token), queryAll(ITEMS_DS, token)]);

    const brands = b.map(p => {
      const P = p.properties;
      return {
        id: clean(p.id),
        name: text(P['Tên brand']),
        group: sel(P['Nhóm']),
        intro: text(P['Giới thiệu ngắn']),
        page: url(P['Trang nội dung']) || p.public_url || p.url,
        web: url(P['Website hãng']),
        docs: url(P['Link tài liệu']),
        shop: url(P['Link sàn TMĐT']),
        status: sel(P['Trạng thái']),
        order: num(P['Thứ tự']),
      };
    }).sort((x, y) => x.order - y.order);

    const order = Object.fromEntries(brands.map((x, k) => [x.id, k]));
    const items = i.map(p => {
      const P = p.properties;
      return {
        brand: rel(P['Brand'])[0] || '',
        name: text(P['Tên']),
        type: sel(P['Loại']),
        tags: multi(P['Vấn đề / Công dụng']),
        summary: text(P['Tóm tắt']),
        ing: text(P['Thành phần chính']),
        page: url(P['Trang nội dung']) || p.public_url || p.url,
        docs: url(P['Link tài liệu']),
        video: url(P['Video']),
        status: sel(P['Trạng thái']) || 'Hoàn thiện',
        order: num(P['Thứ tự']),
      };
    }).sort((x, y) => (order[x.brand] ?? 99) - (order[y.brand] ?? 99) || x.order - y.order);

    // Lưu đệm 5 phút trên Vercel, sau đó tự lấy lại từ Notion
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=86400');
    res.status(200).json({ updatedAt: new Date().toISOString(), brands, items });
  } catch (e) {
    res.status(502).json({ error: String(e.message || e) });
  }
};
