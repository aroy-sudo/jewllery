export default function ShopLoading() {
  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-6 sm:pt-10 pb-20">
      <div className="pb-8 border-b border-light-outline-variant">
        <div className="h-4 w-32 bg-light-surface-container rounded mb-3 animate-pulse" />
        <div className="h-12 w-80 max-w-full bg-light-surface-container rounded animate-pulse" />
      </div>
      <div className="pt-6 pb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="h-10 w-96 max-w-full bg-light-surface-container rounded-full animate-pulse" />
        <div className="h-10 w-48 bg-light-surface-container rounded-full animate-pulse" />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 h-[290px] sm:h-[380px] animate-pulse"
          />
        ))}
      </div>
    </section>
  );
}
