import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoutesStub } from 'react-router';
import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';
import LeadImage from './LeadImage';

// The image component reads the root loader data, so it needs a data router
const render = (content: Record<string, unknown>) => {
  const Stub = createRoutesStub([
    {
      path: '/',
      Component: () => (
        <LeadImage {...({ content } as unknown as SlotComponentProps)} />
      ),
    },
  ]);
  return renderToStaticMarkup(<Stub />);
};

// The summary of the linked Image, as Plone and Nick serialize it
const summary = {
  '@id': '/images/halfdome2022.jpg',
  '@type': 'Image',
  title: 'halfdome2022.jpg',
  image_field: 'image',
  image_scales: {
    image: [
      {
        download: '@@images/original.jpg',
        width: 1182,
        height: 665,
        scales: {
          large: { download: '@@images/large.jpg', width: 768, height: 432 },
        },
      },
    ],
  },
};

describe('LeadImage', () => {
  it('shows the linked image of Plone, one summary', () => {
    const html = render({ preview_image_link: summary });
    expect(html).toContain('<img');
    expect(html).toContain('/images/halfdome2022.jpg/@@images/large.jpg');
  });

  it('shows the linked image of Nick, a list with one summary', () => {
    const html = render({ preview_image_link: [summary] });
    expect(html).toContain('<img');
    expect(html).toContain('/images/halfdome2022.jpg/@@images/large.jpg');
  });

  it('shows nothing without an image', () => {
    expect(render({ preview_image_link: [] })).toBe('');
    expect(render({})).toBe('');
  });
});
