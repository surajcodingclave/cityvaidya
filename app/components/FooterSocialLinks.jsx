import { homeSocial } from '../home-content';

export default function FooterSocialLinks() {
  return <nav className="footer-social" aria-label="Social media">
    {homeSocial.map(([platform, href]) => (
      <a key={platform} href={href} aria-label={platform} title={platform} target="_blank" rel="noopener noreferrer">
        <svg width="22" height="22" aria-hidden="true" focusable="false">
          <use href={`/social-icons.svg#${platform.toLowerCase()}`} />
        </svg>
      </a>
    ))}
  </nav>;
}
