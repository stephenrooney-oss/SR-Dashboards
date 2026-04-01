import Link from "next/link";

export default function Home() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-2xl font-bold text-foreground mb-2">CRED Dashboards</h1>
      <p className="text-sm text-muted-foreground mb-10">Customer command center previews</p>

      <div className="grid gap-4">
        <Link
          href="/excel-sports"
          className="block rounded-xl border border-border bg-card px-6 py-5 shadow-sm hover:border-gray-300 hover:shadow-md transition-all"
        >
          <div className="text-base font-bold text-foreground">Excel Sports Management</div>
          <div className="text-sm text-muted-foreground mt-1">
            International sales pipeline — PSG, Tottenham, prospect status, rep activity, response rates, pipeline movement, contact gaps
          </div>
        </Link>

        <Link
          href="/sports-marketing-agency"
          className="block rounded-xl border border-border bg-card px-6 py-5 shadow-sm hover:border-gray-300 hover:shadow-md transition-all"
        >
          <div className="text-base font-bold text-foreground">Sports Marketing Agency</div>
          <div className="text-sm text-muted-foreground mt-1">
            Master view — mandates & rights, pipeline flow, deal velocity, account journey, mandate ROI, rep activity, contact gaps
          </div>
        </Link>
      </div>
    </div>
  );
}
