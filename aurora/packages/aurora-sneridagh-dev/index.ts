import type { ConfigType } from '@plone/registry';
import { ContentTypeCondition } from '@plone/layout/helpers';
import TopBar from './components/TopBar/TopBar';
import Footer from './components/Footer/Footer';
import LeadImage from './components/LeadImage/LeadImage';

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

  return config;
}
