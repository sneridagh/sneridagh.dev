import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import config from '@plone/registry';
import { escapeXML, rssFeed, rssResource, toPublicURL } from './rss';

const API = 'http://backend:8080/Plone';
const ORIGIN = 'https://sneridagh.dev';

const posts = [
  {
    '@id': `${API}/blog/newer`,
    title: 'Plone & <React>',
    description: 'A "new" post',
    effective: '2025-10-16T06:50:18.000Z',
    created: '2026-12-08T10:20:51.000Z',
  },
  {
    '@id': `${API}/blog/older`,
    title: 'Older',
    description: '',
    effective: null,
    created: '2024-01-26T08:56:20.000Z',
  },
];

function mockBackend(responses: Record<string, unknown>) {
  const fetchMock = vi.fn(async (url: string) => {
    const path = url.slice(API.length).split('?')[0];
    if (!(path in responses)) return new Response('', { status: 404 });
    const body = responses[path];
    return body instanceof Response ? body : Response.json(body);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  config.settings.apiPath = API;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('escapeXML', () => {
  it('escapes the special characters of XML', () => {
    expect(escapeXML(`a & <b> "c" 'd'`)).toBe(
      'a &amp; &lt;b&gt; &quot;c&quot; &apos;d&apos;',
    );
  });
});

describe('toPublicURL', () => {
  it('replaces the backend with the public origin', () => {
    expect(toPublicURL(`${API}/blog/post`, ORIGIN)).toBe(`${ORIGIN}/blog/post`);
    expect(toPublicURL(API, ORIGIN)).toBe(`${ORIGIN}/`);
  });

  it('keeps other URLs', () => {
    expect(toPublicURL('https://example.com/a', ORIGIN)).toBe(
      'https://example.com/a',
    );
  });
});

describe('rssFeed', () => {
  const channel = {
    title: 'Blog – Site',
    description: 'Posts',
    language: 'en',
    link: `${ORIGIN}/blog`,
    self: `${ORIGIN}/blog/@rss`,
  };

  it('lists the items with public links and publication dates', () => {
    const xml = rssFeed(channel, posts, ORIGIN);
    expect(xml).toContain(
      '<atom:link href="https://sneridagh.dev/blog/@rss" rel="self" type="application/rss+xml"/>',
    );
    expect(xml).toContain('<title>Plone &amp; &lt;React&gt;</title>');
    expect(xml).toContain('<link>https://sneridagh.dev/blog/newer</link>');
    expect(xml).toContain(
      '<guid isPermaLink="true">https://sneridagh.dev/blog/newer</guid>',
    );
    expect(xml).toContain('<pubDate>Thu, 16 Oct 2025 06:50:18 GMT</pubDate>');
    expect(xml).toContain('<description>A &quot;new&quot; post</description>');
    expect(xml).toContain(
      '<lastBuildDate>Thu, 16 Oct 2025 06:50:18 GMT</lastBuildDate>',
    );
    expect(xml).not.toContain(API);
  });

  it('falls back to the creation date, and leaves out an empty description', () => {
    const xml = rssFeed(channel, [posts[1]], ORIGIN);
    expect(xml).toContain('<pubDate>Fri, 26 Jan 2024 08:56:20 GMT</pubDate>');
    expect(xml.match(/<description>/g)).toHaveLength(1);
  });
});

describe('rssResource', () => {
  const request = new Request(`${ORIGIN}/blog/@rss`);

  it('answers the feed of the posts below the folder', async () => {
    const fetchMock = mockBackend({
      '/blog': { title: 'Blog', description: '' },
      '/@site': {
        'plone.site_title': 'Personal blog',
        'plone.default_language': 'en',
      },
      '/@search': { items: posts },
    });

    const response = await rssResource({ request, path: '/blog' });
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe(
      'application/rss+xml; charset=utf-8',
    );
    const xml = await response.text();
    expect(xml).toContain('<title>Blog – Personal blog</title>');
    expect(xml).toContain('<description>Personal blog</description>');
    expect(xml).toContain('<link>https://sneridagh.dev/blog</link>');

    const search = new URL(
      fetchMock.mock.calls.find(([url]) => url.includes('@search'))![0],
    );
    expect(search.searchParams.get('path.query')).toBe('/blog');
    expect(search.searchParams.getAll('portal_type')).toEqual(['Post']);
    expect(search.searchParams.get('sort_on')).toBe('effective');
    expect(search.searchParams.get('sort_order')).toBe('descending');
  });

  it('answers 404 for a folder that does not exist', async () => {
    mockBackend({ '/@site': {}, '/@search': { items: [] } });
    const response = await rssResource({ request, path: '/nothing' });
    expect(response.status).toBe(404);
  });

  it('answers 404 for a path below the resource', async () => {
    const response = await rssResource({
      request,
      path: '/blog',
      subpath: 'more',
    });
    expect(response.status).toBe(404);
  });

  it('answers 502 when the backend fails', async () => {
    mockBackend({
      '/blog': new Response('', { status: 500 }),
      '/@site': {},
      '/@search': { items: [] },
    });
    const response = await rssResource({ request, path: '/blog' });
    expect(response.status).toBe(502);
  });
});
