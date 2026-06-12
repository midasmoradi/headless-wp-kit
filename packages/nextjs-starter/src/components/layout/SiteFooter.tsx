import { starterConfig } from '../../../starter.config';

export function SiteFooter() {
  return (
    <footer className="shell-footer">
      <div className="container">
        <p>{starterConfig.name} — by {starterConfig.author.name}</p>
      </div>
    </footer>
  );
}
