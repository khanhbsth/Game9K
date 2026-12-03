/** Decorative field-guide diagrams; they do not represent user or project data. */
export function SectionIllustration({ variant }: { variant: 'passport' | 'launchpad' | 'creator' | 'catalog' | 'game' }) {
  return <div className={`section-illustration section-illustration--${variant}`} aria-hidden="true">
    <span className="section-illustration-orbit" />
    <span className="section-illustration-shape section-illustration-shape--one" />
    <span className="section-illustration-shape section-illustration-shape--two" />
    <span className="section-illustration-shape section-illustration-shape--three" />
  </div>;
}
