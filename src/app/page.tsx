import Link from "next/link"

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-20">
      <div className="text-center mb-16">
        <h1 className="text-5xl md:text-7xl font-display font-black text-alabaster text-balance tracking-tight">
          Matchmakers for the creator economy
        </h1>
        <p className="mt-6 text-xl text-alabaster/60 max-w-2xl mx-auto">
          InfluzWorld is the marketplace where brands find creators and editors,
          and creators find their next campaign. MVP — built for Aaradhy, Yug
          and Yatharth to hand off cleanly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {[
          { label: "Creators & editors", count: "2", value: "profiles online" },
          { label: "Projects posted", count: "0", value: "open briefs" },
          { label: "Avg response", count: "<2h", value: "median first reply" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-6 rounded-xl border border-charcoal/30 bg-charcoal/30"
          >
            <div className="text-3xl font-display font-bold text-cyan">{stat.count}</div>
            <div className="mt-1 text-sm text-alabaster/60">{stat.label}</div>
            <div className="text-xs text-alabaster/40">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-charcoal/30 bg-charcoal/30 p-8 md:p-12">
        <h2 className="text-3xl font-display font-bold text-alabaster mb-6">Ready to start?</h2>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/creators" className="px-6 py-3 bg-sapphire text-alabaster rounded-xl font-semibold hover:bg-sapphire/90 transition-colors">
            Browse creators
          </Link>
          <Link href="/creators" className="px-6 py-3 border border-charcoal/50 rounded-xl font-semibold text-alabaster hover:bg-charcoal/50 transition-colors">
            Post a project
          </Link>
        </div>
      </div>
    </div>
  )
}