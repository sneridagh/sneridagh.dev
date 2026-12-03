import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';
import type { Content } from '@plone/types';
import Image from '@plone/layout/components/Image/Image';

// A Post's lead image is a relation to an Image (the ICTA behavior).
type PostContent = Content & {
  preview_image_link?: Content | null;
  preview_caption_link?: string | null;
};

/**
 * The lead image of a blog post, above its title, the whole width of the
 * layout, as on the Volto site.
 */
const LeadImage = (props: SlotComponentProps) => {
  const content = props.content as PostContent;
  const image =
    content.preview_image_link ||
    (content.image ? content : null) ||
    (content.preview_image ? content : null);

  if (!image) return null;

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
      />
    </div>
  );
};

export default LeadImage;
