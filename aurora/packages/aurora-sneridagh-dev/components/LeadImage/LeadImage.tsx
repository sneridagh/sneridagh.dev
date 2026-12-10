import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';
import type { Content } from '@plone/types';
import Image from '@plone/layout/components/Image/Image';
import config from '@plone/registry';

// A Post's lead image is a relation to an Image (the ICTA behavior). Plone
// serializes it as the summary of the Image, Nick as a list with that summary.
type PostContent = Content & {
  preview_image_link?: Content | Content[] | null;
  preview_caption_link?: string | null;
};

// The lead image is at most the layout container wide
// (`--layout-container-width`, 1440px in the theme). `config.settings.layout`
// carries that width in pixels from `@plone/blocks` on; until then use 1440.
const getLayoutContainerWidth = () => {
  const layout = config.settings.layout as
    { containerWidths?: Record<string, number> } | undefined;
  return layout?.containerWidths?.layout ?? 1440;
};

/**
 * The lead image of a blog post, above its title, the whole width of the
 * layout, as on the Volto site.
 */
const LeadImage = (props: SlotComponentProps) => {
  const content = props.content as PostContent;
  const link = content.preview_image_link;
  const image =
    (Array.isArray(link) ? link[0] : link) ||
    (content.image ? content : null) ||
    (content.preview_image ? content : null);

  if (!image) return null;

  // Tell the browser how wide the image renders, so it picks a fitting scale
  // from the `srcset` instead of assuming the full viewport. It loads eagerly,
  // so `sizes` cannot start with `auto`.
  const containerWidth = getLayoutContainerWidth();
  const sizes = `(max-width: ${containerWidth}px) 100vw, ${containerWidth}px`;

  return (
    <div className="sneridagh-lead-image">
      <Image
        item={image}
        imageField={
          image === content && !content.image ? 'preview_image' : 'image'
        }
        alt={content.preview_caption_link || ''}
        responsive={true}
        loading="eager"
        sizes={sizes}
      />
    </div>
  );
};

export default LeadImage;
