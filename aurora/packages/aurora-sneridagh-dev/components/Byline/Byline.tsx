import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';

const AUTHOR = 'Víctor Fernández de Alba';

// Dates in Spanish, as on the Volto site: 7/2/2024, and the long form on hover.
const shortDate = new Intl.DateTimeFormat('es', { timeZone: 'UTC' });
const longDate = new Intl.DateTimeFormat('es', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: 'UTC',
});

/**
 * The byline of a blog post, under its title, as on the Volto site:
 * "by Víctor Fernández de Alba on 7/2/2024".
 */
const Byline = (props: SlotComponentProps) => {
  const { content } = props;
  const value = content?.effective || content?.modified;
  const date = value ? new Date(value) : null;

  return (
    <div className="sneridagh-byline">
      by {AUTHOR}
      {date && !Number.isNaN(date.getTime()) && (
        <>
          {' '}
          on{' '}
          <time dateTime={value} title={longDate.format(date)}>
            {shortDate.format(date)}
          </time>
        </>
      )}
    </div>
  );
};

export default Byline;
