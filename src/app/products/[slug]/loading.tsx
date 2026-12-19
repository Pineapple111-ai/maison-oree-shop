export default function Loading() {
  return (
    <div className="container-x grid gap-10 py-6 lg:grid-cols-[1.25fr_1fr]">
      <div className="aspect-[4/5] animate-pulse bg-ivory-deep" />
      <div className="space-y-4">
        <div className="h-4 w-24 animate-pulse bg-ivory-deep" />
        <div className="h-7 w-3/4 animate-pulse bg-ivory-deep" />
        <div className="h-6 w-32 animate-pulse bg-ivory-deep" />
        <div className="h-40 animate-pulse bg-ivory-deep" />
      </div>
    </div>
  );
}
