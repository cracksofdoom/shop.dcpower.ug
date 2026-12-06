import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-width footer-grid">
        <div>
          <Link className="brand brand--footer" href="/">
            <span className="brand__mark">DC</span>
            <span className="brand__type">
              POWER<small>UGANDA</small>
            </span>
          </Link>
          <p>Practical solar products for reliable power at home, at work and on the move.</p>
        </div>
        <div>
          <h2>Shop</h2>
          <Link href="/">All products</Link>
          <Link href="/search">Search products</Link>
          <Link href="/cart">Your cart</Link>
        </div>
        <div>
          <h2>Help</h2>
          <Link href="/delivery">Delivery</Link>
          <Link href="/warranty">Warranty</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-contact">
          <span className="eyebrow">Need a hand?</span>
          <strong>Talk to our solar team</strong>
          <p>Get help choosing the right equipment for your project.</p>
          <Link href="/contact" className="text-link">
            Contact DC Power <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="site-width footer-bottom">
        <span>DC Power Uganda</span>
        <span>Powering better days.</span>
      </div>
    </footer>
  );
}
