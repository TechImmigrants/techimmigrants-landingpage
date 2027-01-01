import { currentPage, pageNavigation, type NavItem } from "../content/navigation";

interface SiteNavProps {
  ariaLabel?: string;
  items?: readonly NavItem[];
}

export function SiteNav({ ariaLabel = "Page sections", items = pageNavigation }: SiteNavProps) {
  return (
    <nav className="ti-nav" aria-label={ariaLabel}>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={currentPage(item, window.location.pathname)}
        >
          {item.label}
          {item.badge ? <small className="ti-badge">{item.badge}</small> : null}
        </a>
      ))}
    </nav>
  );
}
