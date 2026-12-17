import type { ReactNode } from 'react';
import { Link } from '@/components/site/motion/TransitionLink';
import { ScdArrow } from './ScdSymbol';

type Variant = 'primary' | 'line' | 'ink' | 'text';

/**
 * A Community Day button: the petal shape (three round corners, one tip) and the kit's arrow. Links that leave the site
 * tilt the arrow, so it is clear they open somewhere else. A download is a plain link, never a page transition.
 */
export function ScdButton({
  href,
  variant = 'primary',
  download = false,
  icon,
  children,
  className = '',
}: {
  href: string;
  variant?: Variant;
  download?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const external = /^(https?:|mailto:|tel:)/.test(href);
  const classes = `scd-btn scd-btn-${variant} ${className}`;
  const content = (
    <>
      <span>{children}</span>
      {icon ?? <ScdArrow out={external} />}
    </>
  );
  if (external || download) {
    return (
      <a href={href} className={classes} download={download || undefined}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
