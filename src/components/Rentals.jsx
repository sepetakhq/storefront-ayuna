import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import { useConfig } from '@sepetakhq/storefront-kit/config/ConfigProvider';
import { useRentals } from '@sepetakhq/storefront-kit/hooks/queries';
import { rentalLine } from '@sepetakhq/storefront-kit/shared/format';

import { Img, SIZES } from '../ui/Img.jsx';
import { Tile } from './Tile.jsx';
import { sectionText } from '../lib/copy.js';

/** The home anchor the menu link jumps to. */
export const RENTALS_ID = 'disewakan';

/**
 * What the shop rents out. Not product cards: nothing here goes in the cart.
 * Each button opens the booking page, /sewa on this site. No items (bookings off, nothing to rent, an older API) means no
 * section at all.
 */
export function RentalsSection() {
  const { brand } = useConfig();
  const { data } = useRentals();
  const ref = useRef(null);
  const items = data?.items ?? [];
  const hasItems = items.length > 0;
  // The cards are a few of them; the booking page lists the rest.
  const more = typeof data?.total === 'number' && data.total > items.length;

  // A cold load of /#disewakan arrives before this section exists, so the
  // browser's own jump finds nothing. Router navigations are ScrollRestoration's.
  useEffect(() => {
    if (hasItems && window.location.hash === `#${RENTALS_ID}`) ref.current?.scrollIntoView?.();
  }, [hasItems]);

  if (!hasItems) return null;

  const button = sectionText(brand.sections, 'rental_button');

  return (
    <section id={RENTALS_ID} ref={ref} className="ay-section" style={{ scrollMarginTop: 100 }}>
      <div className="ay-inner">
        <div className="ay-head">
          <h2 className="ay-h2">{sectionText(brand.sections, 'rentals_title')}</h2>
          {more && (
            <BookLink href={data.book_url} className="ay-see-all">
              <span>{sectionText(brand.sections, 'rentals_see_all')}</span>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </BookLink>
          )}
        </div>
        <div className="ay-grid">
          {items.map((item) => (
            <article key={item.book_url} className="ay-card">
              <div className="ay-card-media">
                <Img
                  src={item.image}
                  srcSet={item.image_srcset}
                  sizes={SIZES.card}
                  alt={item.name}
                  ratio="1/1"
                  width={item.image_width}
                  height={item.image_height}
                  style={{ background: '#FFF4F8' }}
                  fallback={<Tile label={item.name} tintKey={item.name} size={26} />}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 4px', minWidth: 0 }}>
                <div className="ay-card-name">{item.name}</div>
                {rentalLine(item) && <div style={{ fontSize: 14, fontWeight: 700 }}>{rentalLine(item)}</div>}
              </div>
              {/* Pinned to the card's foot so a row's buttons line up. */}
              <div style={{ marginTop: 'auto', padding: '0 4px 4px' }}>
                <BookLink href={item.book_url} className="ay-btn ay-btn-primary" style={{ width: '100%', minHeight: 44, padding: '0 12px', fontSize: 14, borderRadius: 10 }}>
                  {button}
                </BookLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The menu's way to the booking page, labelled like it; only while it has items. */
export function useRentalsLink() {
  const { brand } = useConfig();
  const { data } = useRentals();
  if (!data?.items?.length) return null;
  return { to: '/sewa', label: sectionText(brand.sections, 'rentals_title') };
}

/** The server sends `/sewa?p=…`; an absolute address (an older API) leaves the site. */
export function BookLink({ href, ...rest }) {
  return href?.startsWith('/') ? <Link to={href} {...rest} /> : <a href={href} {...rest} />;
}
