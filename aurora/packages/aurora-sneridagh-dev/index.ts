import type { ConfigType } from '@plone/registry';
import { ContentTypeCondition } from '@plone/layout/helpers';
import TopBar from './components/TopBar/TopBar';
import Footer from './components/Footer/Footer';
import LeadImage from './components/LeadImage/LeadImage';
import Byline from './components/Byline/Byline';
import { BLOG_PATH, RSS_RESOURCE } from './helpers/rss';

// No "Log in" link in the header, as on the Volto site: editors go to /login.
const NoAnonymousTools = () => null;

export default function install(config: ConfigType) {
  // The row of links above the header
  config.registerSlotComponent({
    name: 'SneridaghTopBar',
    slot: 'header',
    component: TopBar,
  });
  config.reorderSlotComponent({
    slot: 'header',
    name: 'SneridaghTopBar',
    action: 'first',
  });

  // Replaces the anonymous tools of @plone/layout
  config.registerSlotComponent({
    name: 'AnonymousTools',
    slot: 'anonymousTools',
    component: NoAnonymousTools,
  });

  // Replaces the footer of @plone/layout
  config.registerSlotComponent({
    name: 'mainFooter',
    slot: 'mainFooter',
    component: Footer,
  });

  // The lead image of a blog post, above its title
  config.registerSlotComponent({
    name: 'SneridaghLeadImage',
    slot: 'aboveContent',
    component: LeadImage,
    predicates: [ContentTypeCondition(['Post'])],
  });

  // The byline of a blog post, under its title (`belowTitle` slot, since
  // Plone Aurora 1.0.0-alpha.33)
  config.registerSlotComponent({
    name: 'SneridaghByline',
    slot: 'belowTitle',
    component: Byline,
    predicates: [ContentTypeCondition(['Post'])],
  });

  // Every page links to the RSS feed of the blog, for feed readers to find it
  config.registerUtility({
    name: 'SneridaghBlogFeed',
    type: 'contentMetaTags',
    method: ({ site, publicURL }) => [
      {
        tagName: 'link',
        rel: 'alternate',
        type: 'application/rss+xml',
        title: site?.['plone.site_title'] || 'Blog',
        href: `${publicURL.replace(/\/+$/, '')}${BLOG_PATH}/${RSS_RESOURCE}`,
      },
    ],
  });

  return config;
}
