import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';
import Byline from './Byline';

const render = (content: Record<string, unknown>) =>
  renderToStaticMarkup(
    <Byline {...({ content } as unknown as SlotComponentProps)} />,
  );

describe('Byline', () => {
  it('shows the author and the publication date, as on the Volto site', () => {
    const html = render({ effective: '2024-02-07T15:28:54+00:00' });
    expect(html).toContain('by Víctor Fernández de Alba on');
    expect(html).toContain('<time dateTime="2024-02-07T15:28:54+00:00"');
    expect(html).toContain('>7/2/2024</time>');
  });

  it('falls back to the modification date', () => {
    expect(render({ modified: '2025-10-16T09:00:00+00:00' })).toContain(
      '>16/10/2025</time>',
    );
  });

  it('shows only the author without a date', () => {
    const html = render({});
    expect(html).toContain('by Víctor Fernández de Alba');
    expect(html).not.toContain('<time');
  });
});
