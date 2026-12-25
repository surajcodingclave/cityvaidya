import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero, WhatsAppIcon } from '../../components/UI';
import { formatPrice, productOrder, products } from '../../clinic';
import { pageMeta } from '../../lib/seo';

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  return product ? pageMeta({
    title: product.name,
    description: `${product.description} Listed by City Vaidya Clinic in Lucknow.`,
    path: '/product/' + product.slug,
    image: `/products/${product.image}.jpg`,
  }) : {};
}

export default async function Page({ params }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  return <>
    <PageHero title={product.name} parent={{ label: 'Shop', href: '/shop' }} path={'/product/' + product.slug} />
    <section className="section shell split product-detail">
      <div className="product-image"><Image src={`/products/${product.image}.jpg`} alt={product.name} width={1280} height={1280} sizes="(max-width: 510px) calc(100vw - 32px), 470px" quality={90} priority /></div>
      <div>
        <p className="eyebrow">{product.category}</p><p className="price">{formatPrice(product.price)}</p>
        <p>{product.description} Please consult the clinic before starting a new product.</p>
        <Link className="button" href={'/order/' + product.slug}>Place order</Link>
        <a className="button button-secondary" href={productOrder(product)}><WhatsAppIcon /> Ask on WhatsApp</a>
        <p className="shop-note"><Link className="text-link" href="/refund_returns">Refund and returns policy</Link></p>
      </div>
    </section>
  </>;
}
