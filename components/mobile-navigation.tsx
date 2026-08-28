"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function MobileNavigation({ items }: { items: readonly (readonly [string, string])[] }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    detailsRef.current?.removeAttribute("open");
  }, [pathname]);

  const closeMenu = () => detailsRef.current?.removeAttribute("open");

  return (
    <details className="mobile-menu" ref={detailsRef}>
      <summary aria-label="Navigation menu"><span /><span /></summary>
      <nav aria-label="Mobile navigation">
        {items.map(([label, href]) => (
          <Link href={href} key={href} onClick={closeMenu}>{label}<span aria-hidden="true">→</span></Link>
        ))}
      </nav>
    </details>
  );
}
