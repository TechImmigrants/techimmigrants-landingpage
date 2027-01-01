import { Menu } from "lucide-react";
import { useEffect, useRef, type MouseEvent } from "react";
import { currentPage, joinLink, pageNavigation, type NavItem } from "../content/navigation";

function close(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest("details")?.removeAttribute("open");
}

interface MobileNavProps {
  ariaLabel?: string;
  items?: readonly NavItem[];
  join?: NavItem;
  menuLabel?: string;
}

export function MobileNav({
  ariaLabel = "Mobile navigation",
  items = pageNavigation,
  join = joinLink,
  menuLabel = "Navigation menu",
}: MobileNavProps) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const onPointerDown = ({ target }: PointerEvent) => {
      if (!ref.current?.contains(target as Node)) ref.current?.removeAttribute("open");
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key !== "Escape" || !ref.current?.open) return;
      ref.current.open = false;
      ref.current.querySelector("summary")?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <details className="ti-mobile-nav" ref={ref}>
      <summary aria-label={menuLabel}>
        <Menu aria-hidden="true" />
      </summary>
      <nav className="ti-mobile-nav__panel ti-liquid-glass" aria-label={ariaLabel}>
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={currentPage(item, window.location.pathname)}
            onClick={close}
          >
            {item.label}
          {item.badge ? <small className="ti-badge">{item.badge}</small> : null}
          </a>
        ))}
        <a className="ti-button ti-button--join" href={join.href} onClick={close}>
          {join.label}
        </a>
      </nav>
    </details>
  );
}
