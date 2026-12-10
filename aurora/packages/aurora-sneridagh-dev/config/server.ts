import type { ConfigType } from '@plone/registry';
import { RSS_RESOURCE, rssResource } from '../helpers/rss';

export default function install(config: ConfigType) {
  // The RSS feed of a folder, for example `/blog/@rss`
  config.registerUtility({
    name: RSS_RESOURCE,
    type: 'contentResource',
    method: rssResource,
  });

  return config;
}
