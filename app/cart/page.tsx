import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getAllProducts } from '@/lib/catalog/data';
import { parseCart } from '@/lib/cart/cookie';
import { removeFromCart, updateCartQuantity } from '@/lib/cart/actions';
import { productImage } from '@/lib/catalog/image';
import { ugx } from '@/lib/format';
import Image from 'next/image';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Your cart', robots: { index: false, follow: false } };

async function CartContent() {
  const jar = await cookies();
  const cart = parseCart(jar.get('cart')?.value);
  const products = await getAllProducts();
  const items = Object.entries(cart)
    .map(([id, quantity]) => ({
      product: products.find((product) => product.id === id && product.active),
      quantity,
    }))
    .filter((item): item is { product: NonNullable<typeof item.product>; quantity: number } =>
      Boolean(item.product),
    );
  const subtotal = items.reduce((sum, item) => sum + (item.product.price ?? 0) * item.quantity, 0);
  const hasQuoteItem = items.some((item) => item.product.price == null);
  return (
    <main id="main-content" className="site-width search-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Cart</span>
      </nav>
      <p className="eyebrow">YOUR SELECTION</p>
      <h1>Shopping cart</h1>
      <p>
        {items.length} {items.length === 1 ? 'product' : 'products'} in your cart
      </p>
      {items.length === 0 ? (
        <div className="empty-state">
          Your cart is empty. Explore the catalogue and add products for your project.
          <p>
            <Link className="text-link" href="/search">
              Browse products <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Cart items">
            {items.map(({ product, quantity }) => {
              const image = productImage(product);
              return (
                <article className="cart-item" key={product.id}>
                  {image ? (
                    <Image src={image} alt="" width={112} height={90} sizes="112px" unoptimized />
                  ) : (
                    <div className="cart-item__placeholder">DC</div>
                  )}
                  <div className="cart-item__info">
                    <p className="eyebrow">
                      {product.brand} · {product.sku}
                    </p>
                    <h2>
                      <Link href={`/p/${product.slug}`}>{product.name}</Link>
                    </h2>
                    <p>{product.price == null ? 'Request a quote' : ugx(product.price)}</p>
                  </div>
                  <div className="cart-item__actions">
                    <form action={updateCartQuantity}>
                      <input type="hidden" name="productId" value={product.id} />
                      <label htmlFor={`qty-${product.id}`}>Qty</label>
                      <input
                        id={`qty-${product.id}`}
                        name="quantity"
                        type="number"
                        min="1"
                        max="99"
                        defaultValue={quantity}
                      />
                      <button type="submit">Update</button>
                    </form>
                    <form action={removeFromCart}>
                      <input type="hidden" name="productId" value={product.id} />
                      <button type="submit" className="remove-button">
                        Remove
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </section>
          <aside className="cart-summary">
            <h2>Order summary</h2>
            <div>
              <span>Subtotal</span>
              <strong>
                {hasQuoteItem
                  ? subtotal > 0
                    ? `${ugx(subtotal)} + quote`
                    : 'To be confirmed'
                  : ugx(subtotal)}
              </strong>
            </div>
            <p>Delivery and final total are confirmed during checkout.</p>
            <Link href="/checkout" className="button primary-button">
              Continue to checkout <span aria-hidden="true">→</span>
            </Link>
            <Link href="/search" className="cart-continue">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" className="site-width search-page">
          <p>Loading cart…</p>
        </main>
      }
    >
      <CartContent />
    </Suspense>
  );
}
