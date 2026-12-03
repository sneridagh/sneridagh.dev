import SectionWrapper from '@plone/layout/components/SectionWrapper/SectionWrapper';
import PloneLogo from './plone-logo.svg';

/**
 * The footer of sneridagh.dev, as on the Volto site.
 */
const Footer = () => {
  return (
    <SectionWrapper section="footer" className="main-footer sneridagh-footer">
      <div className="sneridagh-footer__logo">
        <img src={PloneLogo} alt="Plone logo" title="Plone logo" />
      </div>
      <div className="sneridagh-footer__message">Resistance is Futile</div>
      <a className="sneridagh-footer__powered-by" href="https://plone.org">
        Powered by Plone
      </a>
      <div className="sneridagh-footer__branding">
        Made with{' '}
        <span role="img" aria-label="love">
          ❤️
        </span>{' '}
        by <a href="https://github.com/sneridagh">@sneridagh</a>
        <br />
        Site Logo made by Alex Fernández de Alba Ávalo
      </div>
    </SectionWrapper>
  );
};

export default Footer;
