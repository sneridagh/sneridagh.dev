import config from '@plone/registry';

/** The resource of the feed, below the path of a folder: `/blog/@rss`. */
export const RSS_RESOURCE = '@rss';

/** The folder whose posts the head of every page links to as the feed. */
export const BLOG_PATH = '/blog';

/** The types of the items of the feed. */
export const FEED_TYPES = ['Post'];

/** The number of items in the feed, the latest first. */
export const FEED_SIZE = 20;

/** Feed readers poll often, and the posts change slowly. */
export const CACHE_CONTROL = 'public, max-age=3600';

export interface FeedItem {
  '@id': string;
  title?: string | null;
  description?: string | null;
  effective?: string | null;
  created?: string | null;
}

export interface FeedChannel {
  title: string;
  description: string;
  language: string;
  /** The absolute public URL of the folder. */
  link: string;
  /** The absolute public URL of the feed itself. */
  self: string;
}

/** The backend URL, without a trailing slash. */
export function backendURL() {
  return String(config.settings.apiPath).replace(/\/+$/, '');
}

/**
 * The public URL of a backend URL, with the origin of the request, like the
 * sitemaps of Plone Aurora: feeds need absolute URLs.
 */
export function toPublicURL(url: string, origin: string) {
  const backend = backendURL();
  if (url !== backend && !url.startsWith(`${backend}/`)) return url;
  return `${origin}${url.slice(backend.length) || '/'}`;
}

/** Escapes a text for an XML element or attribute. */
export function escapeXML(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/** A date in the RFC 822 format of RSS: `Fri, 16 Oct 2025 06:50:18 GMT`. */
export function toRFC822(date: string) {
  return new Date(date).toUTCString();
}

function item(entry: FeedItem, origin: string) {
  const link = escapeXML(toPublicURL(entry['@id'], origin));
  const date = entry.effective || entry.created;
  return [
    '    <item>',
    `      <title>${escapeXML(entry.title || '')}</title>`,
    `      <link>${link}</link>`,
    `      <guid isPermaLink="true">${link}</guid>`,
    date ? `      <pubDate>${toRFC822(date)}</pubDate>` : '',
    entry.description
      ? `      <description>${escapeXML(entry.description)}</description>`
      : '',
    '    </item>',
  ]
    .filter(Boolean)
    .join('\n');
}

/** An RSS 2.0 feed of the items, in the order given. */
export function rssFeed(
  channel: FeedChannel,
  items: FeedItem[],
  origin: string,
) {
  const dates = items
    .map((entry) => entry.effective || entry.created)
    .filter((date): date is string => Boolean(date));

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXML(channel.title)}</title>
    <link>${escapeXML(channel.link)}</link>
    <description>${escapeXML(channel.description)}</description>
    <language>${escapeXML(channel.language)}</language>
    <atom:link href="${escapeXML(channel.self)}" rel="self" type="application/rss+xml"/>
${dates.length ? `    <lastBuildDate>${toRFC822(dates[0])}</lastBuildDate>\n` : ''}${items.map((entry) => item(entry, origin)).join('\n')}
  </channel>
</rss>
`;
}

/**
 * Fetches a REST API endpoint as the anonymous user: the feed is public, so
 * it never shows what a logged-in visitor could see. Answers undefined when
 * the backend fails, and null when the path doesn't exist.
 */
async function fetchJSON<T>(path: string): Promise<T | null | undefined> {
  try {
    const response = await fetch(`${backendURL()}${path}`, {
      headers: { Accept: 'application/json' },
    });
    if (response.status === 404) return null;
    return response.ok ? ((await response.json()) as T) : undefined;
  } catch {
    return undefined;
  }
}

function textResponse(text: string, status: number) {
  return new Response(text, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

/**
 * The `@rss` resource of a folder, for example `/blog/@rss`: the latest
 * posts below it, the newest first by publication date.
 */
export async function rssResource({
  request,
  path,
  subpath,
}: {
  request: Request;
  path: string;
  subpath?: string;
}) {
  if (subpath) return textResponse('Not Found', 404);

  const query = new URLSearchParams({
    'path.query': path,
    sort_on: 'effective',
    sort_order: 'descending',
    b_size: String(FEED_SIZE),
  });
  for (const type of FEED_TYPES) query.append('portal_type', type);
  for (const field of ['effective', 'created']) {
    query.append('metadata_fields', field);
  }

  const [folder, site, search] = await Promise.all([
    fetchJSON<{ title?: string; description?: string }>(path),
    fetchJSON<Record<string, string | undefined>>('/@site'),
    fetchJSON<{ items: FeedItem[] }>(`/@search?${query}`),
  ]);
  if (folder === null) return textResponse('Not Found', 404);
  if (!folder || !search) return textResponse('Bad Gateway', 502);

  const origin = new URL(request.url).origin;
  const siteTitle = site?.['plone.site_title'] || '';
  const xml = rssFeed(
    {
      title: [folder.title, siteTitle].filter(Boolean).join(' – '),
      description: folder.description || siteTitle,
      language: site?.['plone.default_language'] || 'en',
      link: `${origin}${path}`,
      self: `${origin}${path}/${RSS_RESOURCE}`,
    },
    search.items,
    origin,
  );

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': CACHE_CONTROL,
    },
  });
}
