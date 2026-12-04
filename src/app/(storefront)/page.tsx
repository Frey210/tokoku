import { HeroSection } from '@/components/storefront/HeroSection';
import { HighlightsSection } from '@/components/storefront/HighlightsSection';
import { FeaturedProducts } from '@/components/storefront/FeaturedProducts';
import { getFeaturedProducts } from '@/lib/queries/products';
import { getStoreSettings } from '@/lib/queries/store-settings';

export default async function StorefrontHome() {
  const [store, products] = await Promise.all([getStoreSettings(), getFeaturedProducts()]);
  const mapsUrl = store.social_links.maps_url;
  const mapQuery = encodeURIComponent(`${store.store_name}, ${store.address}`);

  return (
    <>
      <HeroSection settings={store} />
      <HighlightsSection config={store.highlights_config} />
      <FeaturedProducts products={products} />
      {store.address && /^https:\/\/(maps\.app\.goo\.gl\/|www\.google\.com\/maps\/)/i.test(mapsUrl) && (
        <section aria-labelledby="lokasi-toko" className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1.5fr] md:items-center">
          <div>
            <h2 id="lokasi-toko" className="text-3xl font-bold">Lokasi toko</h2>
            <p className="mt-3 font-semibold">{store.store_name}</p>
            <p className="mt-1 text-stone-700">{store.address}</p>
            {store.business_hours && <p className="mt-2 text-stone-700">{store.business_hours}</p>}
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
              Buka di Google Maps
            </a>
          </div>
          <iframe
            title={`Peta lokasi ${store.store_name}`}
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            loading="lazy"
            className="h-72 w-full rounded-[var(--radius-card)] border border-stone-200"
          />
        </section>
      )}
    </>
  );
}
