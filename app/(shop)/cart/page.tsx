import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { getAllProducts } from '@/lib/catalog/data';
import { parseCart } from '@/lib/cart/cookie';
import { removeFromCart, updateCartQuantity } from '@/lib/cart/actions';
import { productImage } from '@/lib/catalog/image';
import { ugx } from '@/lib/format';
import {
  ArrowRight,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { ProductArt } from '@/components/product-art';
import { Skeleton } from '@/components/ui/skeleton';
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
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <main id="main-content" className="site-width page-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <ChevronRight aria-hidden="true" />
        <span aria-current="page">Cart</span>
      </nav>
      <header className="page-title">
        <p className="eyebrow">YOUR SELECTION</p>
        <h1>Shopping cart</h1>
        <p>
          {count} {count === 1 ? 'item' : 'items'} in your cart
        </p>
      </header>
      {items.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            <ShoppingBag />
          </span>
          <h2>Your cart is empty</h2>
          <p>Explore the catalogue and add products for your project.</p>
          <Link className="button" href="/search">
            Browse products <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Cart items">
            {items.map(({ product, quantity }) => {
              const image = productImage(product);
              return (
                <article className="cart-item" key={product.id}>
                  <Link
                    href={`/p/${product.slug}`}
                    className="cart-item__media"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    {image ? (
                      <Image
                        src={image}
                        alt=""
                        width={128}
                        height={128}
                        sizes="128px"
                        unoptimized
                      />
                    ) : (
                      <ProductArt category={product.category} size="sm" />
                    )}
                  </Link>
                  <div className="cart-item__info">
                    <p className="eyebrow">
                      {product.brand} · {product.sku}
                    </p>
                    <h2>
                      <Link href={`/p/${product.slug}`}>{product.name}</Link>
                    </h2>
                    <p className="cart-item__unit">
                      {product.price == null ? 'Request a quote' : `${ugx(product.price)} each`}
                    </p>
                  </div>
                  <div className="cart-item__actions">
                    <form action={updateCartQuantity} className="stepper">
                      <input type="hidden" name="productId" value={product.id} />
                      <button
                        type="submit"
                        name="quantity"
                        value={quantity - 1}
                        disabled={quantity <= 1}
                        aria-label={`One fewer ${product.name}`}
                      >
                        <Minus aria-hidden="true" />
                      </button>
                      <output aria-label="Quantity">{quantity}</output>
                      <button
                        type="submit"
                        name="quantity"
                        value={quantity + 1}
                        disabled={quantity >= 99}
                        aria-label={`One more ${product.name}`}
                      >
                        <Plus aria-hidden="true" />
                      </button>
                    </form>
                    <strong className="cart-item__total">
                      {product.price == null ? 'Quote' : ugx(product.price * quantity)}
                    </strong>
                    <form action={removeFromCart}>
                      <input type="hidden" name="productId" value={product.id} />
                      <button type="submit" className="remove-button">
                        <Trash2 aria-hidden="true" />
                        Remove
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </section>
          <aside className="cart-summary" aria-labelledby="summary-title">
            <h2 id="summary-title">Order summary</h2>
            <dl>
              <div>
                <dt>Items</dt>
                <dd>{count}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>Confirmed at checkout</dd>
              </div>
              <div className="cart-summary__total">
                <dt>Subtotal</dt>
                <dd>
                  {hasQuoteItem
                    ? subtotal > 0
                      ? `${ugx(subtotal)} + quote`
                      : 'To be confirmed'
                    : ugx(subtotal)}
                </dd>
              </div>
            </dl>
            <Link href="/checkout" className="button button--large w-full">
              Continue to checkout <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/search" className="cart-continue">
              Continue shopping
            </Link>
            <p className="cart-summary__note">
              <ShieldCheck aria-hidden="true" /> Your final total is confirmed before you pay.
            </p>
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
        <main id="main-content" className="site-width page-shell" aria-busy="true">
          <div className="page-title">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-3 h-9 w-64" />
          </div>
          <div className="cart-layout">
            <Skeleton className="h-64 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
          <span className="sr-only">Loading cart…</span>
        </main>
      }
    >
      <CartContent />
    </Suspense>
  );
}
