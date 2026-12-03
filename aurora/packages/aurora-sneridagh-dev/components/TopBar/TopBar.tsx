import config from '@plone/registry';
import SectionWrapper from '@plone/layout/components/SectionWrapper/SectionWrapper';

/**
 * The row of links above the logo and the navigation: the sitemap and the
 * profiles of the author, as on the Volto site.
 */
const TopBar = () => {
  const Link = config.getComponent('Link').component!;

  return (
    <SectionWrapper
      section="header"
      width="layout"
      className="sneridagh-topbar"
    >
      <ul className="sneridagh-topbar__links">
        <li>
          <Link href="/sitemap">Sitemap</Link>
        </li>
        <li>
          <a href="https://github.com/sneridagh">GitHub</a>
        </li>
        <li>
          <a href="https://x.com/sneridagh">X</a>
        </li>
      </ul>
    </SectionWrapper>
  );
};

export default TopBar;
