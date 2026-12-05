const NURSING_KEYWORDS = [
  'anm',
  'gnm',
  'nursing',
  'midwifery',
  'nurse',
  'paramedical',
  'healthcare',
  'health care',
  'mnc',
  'msbnpe',
  'inc',
  'counselling',
  'counseling',
  'admission',
  'examination',
  'exam',
  'syllabus',
  'result',
  'merit list',
  'patoda',
  'beed',
  'maharashtra',
];

function decodeXmlEntities(text = '') {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tagName) {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? decodeXmlEntities(match[1]) : '';
}

function extractAtomLink(block) {
  const hrefMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch) return hrefMatch[1].trim();
  return extractTag(block, 'link');
}

export function inferNoticeCategory(text = '') {
  const lower = text.toLowerCase();
  if (/\banm\b|auxiliary nurse/i.test(lower)) return 'ANM';
  if (/\bgnm\b|general nursing/i.test(lower)) return 'GNM';
  if (/exam|hall ticket|timetable|time table|result|marksheet/i.test(lower)) return 'Examinations';
  if (/admission|counselling|counseling|merit|cap round|registration/i.test(lower)) return 'Admissions';
  return 'General';
}

export function isRelevantNursingNotice(title = '', summary = '') {
  const combined = `${title} ${summary}`.toLowerCase();
  return NURSING_KEYWORDS.some((kw) => {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(combined);
  });
}

function normalizeDate(rawDate) {
  if (!rawDate) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
  return parsed.toISOString().slice(0, 10);
}

export function parseFeedXml(xmlText, fallbackSourceName = 'Official Education Feed') {
  if (!xmlText || typeof xmlText !== 'string') return [];

  const feedTitle = extractTag(xmlText.split(/<item|<entry/i)[0] || '', 'title') || fallbackSourceName;
  const items = [];

  // RSS 2.0 <item>
  const rssMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const itemXml of rssMatches) {
    const title = extractTag(itemXml, 'title');
    const summary =
      extractTag(itemXml, 'description') ||
      extractTag(itemXml, 'content:encoded') ||
      'Official nursing education update.';
    const link = extractTag(itemXml, 'link');
    const guid = extractTag(itemXml, 'guid') || link || `${feedTitle}:${title}`;
    const pubDate = normalizeDate(extractTag(itemXml, 'pubDate') || extractTag(itemXml, 'dc:date'));

    if (!title || !isRelevantNursingNotice(title, summary)) continue;
    items.push({
      title,
      summary: summary.slice(0, 320),
      category: inferNoticeCategory(`${title} ${summary}`),
      published_at: pubDate,
      source_name: feedTitle,
      source_url: link,
      external_guid: guid,
    });
  }

  // Atom <entry>
  if (items.length === 0) {
    const atomMatches = xmlText.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
    for (const entryXml of atomMatches) {
      const title = extractTag(entryXml, 'title');
      const summary =
        extractTag(entryXml, 'summary') ||
        extractTag(entryXml, 'content') ||
        'Official nursing education update.';
      const link = extractAtomLink(entryXml);
      const guid = extractTag(entryXml, 'id') || link || `${feedTitle}:${title}`;
      const pubDate = normalizeDate(extractTag(entryXml, 'updated') || extractTag(entryXml, 'published'));

      if (!title || !isRelevantNursingNotice(title, summary)) continue;
      items.push({
        title,
        summary: summary.slice(0, 320),
        category: inferNoticeCategory(`${title} ${summary}`),
        published_at: pubDate,
        source_name: feedTitle,
        source_url: link,
        external_guid: guid,
      });
    }
  }

  return items;
}

export function getConfiguredFeedUrls() {
  const raw = process.env.NOTICE_FEED_URLS || '';
  return raw
    .split(',')
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u));
}

export async function syncExternalFeeds(db, { force = false } = {}) {
  const feedUrls = getConfiguredFeedUrls();
  const cacheMinutes = Math.max(5, Number(process.env.NOTICE_CACHE_MINUTES || 30));
  const syncState = db.prepare('SELECT * FROM feed_sync_log WHERE id = 1').get();

  if (feedUrls.length === 0) {
    db.prepare(
      'UPDATE feed_sync_log SET configured_feeds = 0, last_error = NULL WHERE id = 1'
    ).run();
    return {
      configuredFeeds: 0,
      synced: false,
      reason: 'No external RSS/Atom feed URLs configured in NOTICE_FEED_URLS.',
      lastSyncedAt: syncState?.last_synced_at || null,
      itemsAdded: 0,
    };
  }

  if (!force && syncState?.last_synced_at) {
    const elapsedMs = Date.now() - new Date(syncState.last_synced_at).getTime();
    if (elapsedMs < cacheMinutes * 60 * 1000) {
      return {
        configuredFeeds: feedUrls.length,
        synced: false,
        cached: true,
        lastSyncedAt: syncState.last_synced_at,
        itemsAdded: syncState.last_items_added || 0,
      };
    }
  }

  let itemsAdded = 0;
  const errors = [];

  const upsertNotice = db.prepare(`
    INSERT INTO notices (title, summary, category, published_at, source_name, source_url, is_external, external_guid, is_pinned)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?, 0)
    ON CONFLICT(external_guid) DO UPDATE SET
      title = excluded.title,
      summary = excluded.summary,
      category = excluded.category,
      published_at = excluded.published_at,
      source_name = excluded.source_name,
      source_url = excluded.source_url
  `);

  for (const url of feedUrls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'PragatiNursingSchool-NoticeBot/1.0 (+https://pragatinursingschool.local)',
          Accept: 'application/rss+xml, application/atom+xml, application/xml, application/json, text/xml',
        },
      });
      clearTimeout(timer);

      if (!response.ok) {
        errors.push(`${new URL(url).hostname}: HTTP ${response.status}`);
        continue;
      }

      const contentType = response.headers.get('content-type') || '';
      const bodyText = await response.text();
      let parsedItems = [];

      if (contentType.includes('application/json') || bodyText.trim().startsWith('{') || bodyText.trim().startsWith('[')) {
        try {
          const json = JSON.parse(bodyText);
          const arr = Array.isArray(json) ? json : Array.isArray(json.items) ? json.items : [];
          parsedItems = arr
            .map((entry) => ({
              title: String(entry.title || '').trim(),
              summary: String(entry.summary || entry.content_text || '').trim().slice(0, 320),
              category: inferNoticeCategory(`${entry.title || ''} ${entry.summary || ''}`),
              published_at: normalizeDate(entry.date_published || entry.published_at || entry.pubDate),
              source_name: String(json.title || new URL(url).hostname),
              source_url: String(entry.url || entry.link || url),
              external_guid: String(entry.id || entry.guid || entry.url || entry.title),
            }))
            .filter((item) => item.title && isRelevantNursingNotice(item.title, item.summary));
        } catch {
          errors.push(`${new URL(url).hostname}: Invalid JSON feed format`);
        }
      } else {
        parsedItems = parseFeedXml(bodyText, new URL(url).hostname);
      }

      for (const item of parsedItems) {
        const res = upsertNotice.run(
          item.title,
          item.summary || 'Official nursing education notification.',
          item.category,
          item.published_at,
          item.source_name,
          item.source_url,
          item.external_guid
        );
        if (res.changes > 0) itemsAdded += 1;
      }
    } catch (err) {
      errors.push(`${url}: ${err instanceof Error ? err.message : 'Fetch failed'}`);
    }
  }

  const nowIso = new Date().toISOString();
  const errorStr = errors.length > 0 ? errors.join(' | ') : null;
  db.prepare(
    'UPDATE feed_sync_log SET configured_feeds = ?, last_synced_at = ?, last_error = ?, last_items_added = ? WHERE id = 1'
  ).run(feedUrls.length, nowIso, errorStr, itemsAdded);

  return {
    configuredFeeds: feedUrls.length,
    synced: true,
    lastSyncedAt: nowIso,
    lastError: errorStr,
    itemsAdded,
  };
}
