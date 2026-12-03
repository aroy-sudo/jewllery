import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Suspense } from 'react';
import { FeaturedArrivalsBand } from '@/components/home/FeaturedArrivalsBand';
import { StitchHero } from '@/components/home/StitchHero';
import { FadeIn } from '@/components/motion/FadeIn';
import { ImageReveal } from '@/components/motion/ImageReveal';
import { ParallaxCard } from '@/components/motion/ParallaxCard';
import { RevealText } from '@/components/motion/RevealText';
import { HomeReviews } from '@/components/store/home-reviews';
import { getFeaturedProducts } from '@/lib/queries/products';

const DISCOVER_RINGS_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrBcSGXQS3Y-QFsY3bGpFki5NcD86HovQlY37UXpItRx4f65k10ro4RT9tITf6BpiaJGsz1omWr9Oefv_VGtEWnBAtwWSvcnP6clTMUQ6NOR_szWg8qF8VLuILbiXIUlviawPBss6BeJSXmozeJ52NVcKxl0hEwpS2q8-SkuqMOn2wJV-vKw5xOO4WVT74RIU45S1BAK65HNXnDOa5Sin2_BxB8P-CbxeXLyB9NufvXFjEahR6sw20VXt66OYdezutN9';
const DISCOVER_NECKLACES_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrCfDThZQJI6ufvCBKxn7FN-uojXQPhuJ6BDPt6fHmdvSemKZt5EKVylQAdG0DBc1kv3RpEvsJNb7E_gsywPTsl7DMaMiMXIhpUoYiNcWbas4jQF4-XSFl0GZQtCO7eToZeasSC6yaX0D8-Z69BNECVOkVJ39LwobSsFk8XpnUkB0sZZEi9Kpfyy8XWNvxQT48eu73aNtaW5ZQmbd7J0-73kvGmn6NS_cq0tcapCeR8ZjsQ_Pt6Hu4Vv8a2QBNA_Ff9JjCzH7Q';
const DISCOVER_EARRINGS_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrDCawUa1-qYeRcyNNnS4ovmrVeUJ56cBsA7zT3706h3JRbQdaZTM64XCDAtlvA5dk6rTGhjfgBMfEKfKWHL4FskSY2yrLTIiFVFZ2mDPh6dAjCNGira6uVIc-79ITioUfEaMLaqFNtg6aG82zjyOtRlsgwtZ55eQaCstInL0paycVMyV0Vt2T7aSMGxq7E5xgZaHWwFCGeeACQK5l3OimmS_kG0XfQKQ_hvoSu9XjbwnCjU3zC8PJMe3hHl-gTWtvUbFcVsRA';
const HERITAGE_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrCj9LBfO140i-1Tq_mevvqdOKAxrDbs_R_1Oyusf5Rt0sI0ui7VPiYOlFLjpauQGvE0SwUT8w5nLV_M8O6E0ED4SBB_htFcHLa8EO5yhZNuXV6Sf07FGvE3yUn12vT-JOL0A__Jt7RGWqCAWUDWR71oykZC191jW-flSfKN-AVT8SC5UZPblbeEIeqyzWKMbiuPWQFHJMf47BRd3NMZ8sQOaRsPB5fkDU6zEb9_tTXtZuie3kSUz1UCpBfXwDUgtsJpbTb4x9tK-oaq';
const REVIEW_PORTRAIT_IMG =
  'https://lh3.googleusercontent.com/aida/ALJJyrCZwQG2siufYVz4OJt_sU64QbTpacPDciEE3LKXrsj_DWP7Y2N5n-CQ37nf_j0KEWeR0CVxTtUXSi2g9MJ1vWGrLnOtnKeaeYY7gI0qBbM3fQdUyF_F_69dFSOl7OWjqT2rfSuqd-0CPo90hsLQc-W4c5YTcfhvSnHCjAOJyVxY_wHjf46CxFRPFh_5QpBdnFuwvt9S20iMdLukHUG6nKYIqOdksLrbRuDjLWj_5gilg2H-GuxKtJCKfsPfxHAPD3i5lHQfjrT6CVBwhA';

async function HydratedHero() {
  const featured = await getFeaturedProducts(3);
  return <StitchHero featured={featured} />;
}

async function HydratedFeaturedArrivals() {
  const featured = await getFeaturedProducts(9);
  return <FeaturedArrivalsBand products={featured} />;
}

function FeaturedBandSkeleton() {
  return (
    <section className="bg-light-primary-container py-12 sm:py-16 lg:py-20">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin">
        <div className="h-12 w-72 max-w-full rounded bg-light-primary/60 mb-8 sm:mb-10 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-md bg-light-surface-container-lowest/90 p-4 h-[280px] sm:h-[380px] animate-pulse"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<StitchHero featured={[]} />}>
        <HydratedHero />
      </Suspense>

      {/* Craftsmanship & Metrics Strip (Exact Stitch Sand Surface) */}
      <section className="border-y border-light-outline-variant bg-sand-surface text-on-sand-surface">
        <FadeIn
          delay={0.1}
          className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-7 sm:py-8 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-8"
        >
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-lg-mobile lg:text-headline-lg tabular-nums text-light-primary">
              18K
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              100% recycled solid gold
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-lg-mobile lg:text-headline-lg tabular-nums text-light-primary">
              150+
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Signature pieces crafted
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-lg-mobile lg:text-headline-lg tabular-nums text-light-primary">
              1.2K+
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Verified 5-star reviews
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-lg-mobile lg:text-headline-lg tabular-nums text-light-primary">
              Lifetime
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              Complimentary care &amp; resizing
            </span>
          </div>
        </FadeIn>
      </section>

      {/* Discover Jewellery Collection (Staggered Editorial Layout + Parallax) */}
      <section
        id="collections"
        className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-12 sm:py-16 lg:py-24"
      >
        <div className="text-center max-w-xl mx-auto pb-10 sm:pb-12 lg:pb-16">
          <RevealText delay={0.1}>
            <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
              Discover Jewellery Collection
            </h2>
          </RevealText>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-10 sm:gap-y-14 lg:gap-x-10 items-center">
          {/* Left Column: Rings for Joyful Connection */}
          <div className="lg:col-span-6 lg:pt-28">
            <ParallaxCard offset={24}>
              <ImageReveal delay={0.15}>
                <Link
                  href="/shop?category=rings"
                  className="group grid grid-cols-1 sm:grid-cols-12 gap-6 items-center"
                >
                  <div className="sm:col-span-5 flex flex-col items-start gap-4 order-2 sm:order-1">
                    <h3 className="font-headline text-headline-sm text-light-on-surface text-balance">
                      Rings for Joyful Connection
                    </h3>
                    <span className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-md text-light-on-surface transition-all duration-state-change group-hover:bg-light-primary group-hover:text-light-on-primary group-hover:border-light-primary active:scale-[0.97]">
                      <span>See All</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <div className="sm:col-span-7 order-1 sm:order-2 overflow-hidden rounded-sm bg-sand-surface aspect-[3/4]">
                    <img
                      src={DISCOVER_RINGS_IMG}
                      alt="18k gold and diamond rings"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                </Link>
              </ImageReveal>
            </ParallaxCard>
          </div>

          {/* Right Column: Arch Necklaces + Tall Earrings */}
          <div className="lg:col-span-6 flex flex-col gap-14 lg:gap-20">
            <ParallaxCard offset={20}>
              <ImageReveal delay={0.3}>
                <Link
                  href="/shop?category=necklaces"
                  className="group grid grid-cols-1 sm:grid-cols-12 gap-6 items-center"
                >
                  <div className="sm:col-span-7 overflow-hidden rounded-t-full bg-light-surface-container-low aspect-[3/4]">
                    <img
                      src={DISCOVER_NECKLACES_IMG}
                      alt="Fine gold pendant necklaces"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="sm:col-span-5 flex flex-col items-start gap-4">
                    <h3 className="font-headline text-headline-sm text-light-on-surface text-balance">
                      Inspiration with necklaces
                    </h3>
                    <span className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-md text-light-on-surface transition-all duration-state-change group-hover:bg-light-primary group-hover:text-light-on-primary group-hover:border-light-primary active:scale-[0.97]">
                      <span>See All</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </ImageReveal>
            </ParallaxCard>

            <ParallaxCard offset={28}>
              <ImageReveal delay={0.45}>
                <Link
                  href="/shop?category=earrings"
                  className="group grid grid-cols-1 sm:grid-cols-12 gap-6 items-center"
                >
                  <div className="sm:col-span-5 flex flex-col items-start gap-4 order-2 sm:order-1">
                    <h3 className="font-headline text-headline-sm text-light-on-surface text-balance">
                      Discover Amazing Earrings
                    </h3>
                    <span className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-md text-light-on-surface transition-all duration-state-change group-hover:bg-light-primary group-hover:text-light-on-primary group-hover:border-light-primary active:scale-[0.97]">
                      <span>See All</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-state-change group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <div className="sm:col-span-7 order-1 sm:order-2 overflow-hidden rounded-sm bg-sand-surface aspect-[3/4]">
                    <img
                      src={DISCOVER_EARRINGS_IMG}
                      alt="Sculptural gold hoop earrings"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                </Link>
              </ImageReveal>
            </ParallaxCard>
          </div>
        </div>
      </section>

      {/* New Arrivals & Catalogue (Hydrated from Supabase + Horizontal Stagger) */}
      <Suspense fallback={<FeaturedBandSkeleton />}>
        <HydratedFeaturedArrivals />
      </Suspense>

      {/* Atelier Heritage Section (Exact Stitch Arch-Topped Photo) */}
      <section id="atelier" className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <ImageReveal delay={0.15} duration={1.15}>
              <div className="overflow-hidden rounded-t-full rounded-b-md bg-sand-surface border border-light-outline-variant aspect-[4/3]">
                <img
                  src={HERITAGE_IMG}
                  alt="Master jeweller setting a stone by hand in the Aurelia atelier"
                  className="w-full h-full object-cover"
                />
              </div>
            </ImageReveal>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-5">
            <FadeIn delay={0.15}>
              <span className="font-label text-label-md uppercase tracking-widest text-light-secondary">
                The Atelier
              </span>
            </FadeIn>
            <FadeIn delay={0.25}>
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
                Tradition Cared For Since 1970
              </h2>
            </FadeIn>
            <FadeIn delay={0.35}>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Every Aurelia piece begins as a hand-carved wax model in our family workshop. We cast
                exclusively in certified metals and pair each stone for warmth, brilliance, and
                lifelong wearability.
              </p>
            </FadeIn>
            <FadeIn delay={0.45}>
              <div className="pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-light-primary text-light-primary bg-transparent px-6 py-3 font-label text-label-lg transition-all duration-state-change ease-state-change hover:bg-light-primary hover:text-light-on-primary active:scale-[0.97]"
                >
                  <span>Explore our craft</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Customer Review Section */}
      <section
        id="reviews"
        className="border-t border-light-outline-variant bg-sand-surface text-on-sand-surface py-12 sm:py-16 lg:py-20"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin">
          <FadeIn className="text-center mb-8 sm:mb-12">
            <span className="font-label text-label-md uppercase tracking-widest text-on-sand-surface">
              Verified Buyers
            </span>
            <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface mt-1">
              What People Say
            </h2>
          </FadeIn>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <HomeReviews />

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <ImageReveal delay={0.2}>
                <div className="w-full max-w-[360px] overflow-hidden rounded-t-full rounded-b-md bg-light-surface-container-lowest border border-light-outline-variant aspect-[3/4]">
                  <img
                    src={REVIEW_PORTRAIT_IMG}
                    alt="Portrait of verified Aurelia customer wearing gold necklace and rings"
                    className="w-full h-full object-cover"
                  />
                </div>
              </ImageReveal>
            </div>
          </div>
        </div>
      </section>

      {/* High-Contrast Call-to-Action Banner */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-12 sm:py-16 lg:py-20">
        <FadeIn>
          <div className="rounded-xl bg-light-primary-container text-light-on-primary-container p-6 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
            <div className="max-w-xl flex flex-col gap-3">
              <span className="font-label text-label-md uppercase tracking-widest text-light-on-primary-container">
                Bespoke &amp; Concierge
              </span>
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-primary text-balance">
                Find the Piece Made for Your Moment
              </h2>
              <p className="font-body text-body-md sm:text-body-lg text-light-on-primary-container text-pretty">
                Share your inspiration or ring size with our gemologists for tailored
                recommendations, complimentary sizing, and insured express delivery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-lowest text-light-primary px-7 py-3.5 font-label text-label-lg transition-all duration-state-change hover:bg-sand-surface active:scale-[0.97]"
              >
                <span>Shop the collection</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* Contact Us (Exact Stitch Socials Row) */}
      <section id="contact" className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pb-12 sm:pb-16 lg:pb-20">
        <FadeIn>
          <div className="pt-12 border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-light-on-surface">Contact Us</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Connect with our atelier on WhatsApp or follow our latest releases.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://wa.me/14155550148"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 2C6.48 2 2 6.48 2 12C2 13.85 2.5 15.58 3.38 17.07L2.2 21.8L7.05 20.64C8.5 21.5 10.19 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.2 8.7C9 8.3 8.8 8.3 8.5 8.3C8.2 8.3 7.8 8.6 7.6 9C7.3 9.5 7.2 10.6 7.8 11.7C8.4 12.8 9.6 14.3 11.5 15.1C13.1 15.8 13.7 15.7 14.2 15.5C14.7 15.3 15.5 14.7 15.7 14.1C15.9 13.5 15.9 13 15.8 12.9C15.7 12.7 15.4 12.6 14.9 12.4C14.5 12.2 13.6 11.8 13.4 11.7C13.2 11.6 13 11.6 12.8 11.9C12.6 12.2 12.2 12.7 12 12.9C11.8 13.1 11.6 13.1 11.2 12.9C10.8 12.7 9.9 12.4 9.1 11.6C8.5 11.1 8.1 10.4 8 10.1C7.9 9.8 8 9.6 8.2 9.4L8.7 8.9C8.9 8.7 9 8.5 9.2 8.7Z"
                    fill="currentColor"
                  />
                </svg>
              </a>

              <a
                href="https://instagram.com/aurelia.atelier"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:text-light-primary"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
                  <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>

              <a
                href="https://pinterest.com/aureliajewellery"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest"
                className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:text-light-primary"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M9.8 18.2L11.2 12.6C10.9 12.1 10.8 11.4 11 10.7C11.3 9.7 12.2 9.1 13.1 9.3C14 9.5 14.4 10.4 14.1 11.4C13.9 12.2 13.2 13.1 12.4 13.1C11.9 13.1 11.6 12.7 11.8 12.1"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </a>

              <a
                href="https://youtube.com/@aureliaatelier"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:text-light-primary"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="2.5" y="5" width="19" height="14" rx="4" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M10 9.5L15.5 12L10 14.5V9.5Z" fill="currentColor" />
                </svg>
              </a>
            </div>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
