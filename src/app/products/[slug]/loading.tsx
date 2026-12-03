export default function ProductDetailLoading() {
  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin py-8 sm:py-12">
      <div className="h-4 w-48 bg-light-surface-container rounded mb-8 animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14">
        <div className="lg:col-span-6 aspect-[4/5] sm:aspect-square rounded-md bg-light-surface-container animate-pulse" />
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="h-4 w-24 bg-light-surface-container rounded animate-pulse" />
          <div className="h-12 w-3/4 bg-light-surface-container rounded animate-pulse" />
          <div className="h-20 w-full bg-light-surface-container rounded animate-pulse" />
          <div className="h-10 w-36 bg-light-surface-container rounded animate-pulse" />
          <div className="flex items-center gap-3 pt-2">
            <div className="h-12 w-48 bg-light-surface-container rounded-full animate-pulse" />
            <div className="h-12 w-32 bg-light-surface-container rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
}
