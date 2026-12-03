import { CalendarDays, Hammer, Info, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { Card } from "@/components/ui/card";
import { categories, formatNumber, history, player, villages } from "./sampleData";

const trophyGain = history.trophies.at(-1).total - history.trophies[0].total;
const highestWeeklyDonation = Math.max(...history.donations.flatMap(({ sent, received }) => [sent, received]));

function TrophyChart() {
  return (
    <Card className="min-w-0 gap-4 p-4 sm:p-5 lg:gap-5 lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="pi-section-title">Trophy progression</h3>
          <p className="mt-1 text-muted-foreground">Home Village · {history.period}</p>
        </div>
        <span className="pi-complete inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-sm font-medium tabular-nums">
          <TrendingUp aria-hidden="true" className="size-4" />
          +{formatNumber(trophyGain)} trophies
        </span>
      </div>
      <div className="h-56 min-w-0 sm:h-64 lg:h-72" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history.trophies} accessibilityLayer={false} margin={{ top: 10, right: 12, bottom: 4, left: 0 }}>
            <defs>
              <linearGradient id="pi-trophy-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--pi-series)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--pi-series)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={16} tickMargin={12} />
            <YAxis domain={[5400, 5900]} ticks={[5400, 5500, 5600, 5700, 5800, 5900]} width={48} axisLine={false} tickLine={false} tickMargin={8} tickFormatter={formatNumber} />
            <Area type="linear" dataKey="total" stroke="var(--pi-series)" strokeWidth={2.5} fill="url(#pi-trophy-fill)" dot={{ r: 3, fill: "var(--pi-series)", stroke: "var(--card)", strokeWidth: 1 }} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Trophy progression sample records</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Trophies</th></tr></thead>
        <tbody>
          {history.trophies.map(({ date, total }) => (
            <tr key={date}><th scope="row">{date}</th><td>{formatNumber(total)}</td></tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function DonationActivity() {
  return (
    <Card className="gap-4 p-4 sm:p-5 lg:gap-5 lg:p-6">
      <div>
        <h3 className="pi-section-title">Donation activity</h3>
        <p className="mt-1 text-muted-foreground">Troops sent and received per week</p>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground sm:text-sm">
        <span className="inline-flex items-center gap-1.5"><span className="pi-donation-sent size-2.5 rounded-sm" />Donated</span>
        <span className="inline-flex items-center gap-1.5"><span className="pi-donation-received size-2.5 rounded-sm" />Received</span>
      </div>
      <dl className="space-y-3 lg:space-y-4">
        {history.donations.map(({ date, sent, received }) => (
          <div className="grid grid-cols-[5.15rem_minmax(0,1fr)_2rem] items-center gap-x-2 gap-y-0.5 sm:gap-x-3" key={date}>
            <dt className="row-span-2 whitespace-nowrap font-medium">{date}</dt>
            <dd className="contents">
              <span aria-hidden="true" className="h-1.5 rounded-full bg-muted">
                <span className="pi-donation-sent block h-full rounded-full" style={{ width: `${100 * sent / highestWeeklyDonation}%` }} />
              </span>
              <span className="text-right text-sm text-muted-foreground tabular-nums">{formatNumber(sent)}<span className="sr-only"> donated</span></span>
              <span aria-hidden="true" className="h-1.5 rounded-full bg-muted">
                <span className="pi-donation-received block h-full rounded-full" style={{ width: `${100 * received / highestWeeklyDonation}%` }} />
              </span>
              <span className="text-right text-sm text-muted-foreground tabular-nums">{formatNumber(received)}<span className="sr-only"> received</span></span>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export default function HistoryView() {
  return (
    <div className="space-y-4">
      <div className="pi-history-note flex items-start gap-2.5 rounded-xl border p-3.5 text-sm sm:items-center">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 sm:mt-0" />
        <p><strong className="font-semibold">Planned functionality.</strong> The charts and timeline use illustrative records for {history.period}.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr] lg:gap-5">
        <TrophyChart />
        <DonationActivity />
        <Card className="gap-4 p-4 sm:p-5">
          <h3 className="pi-section-title">Recent upgrade timeline</h3>
          <ol className="divide-y">
            {history.upgrades.map(({ date, category, unit, before, after }) => {
              const { village, name } = categories.find(({ id }) => id === category);
              const villageName = villages.find(({ id }) => id === village).name;
              return (
                <li key={unit} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0 sm:gap-3">
                  <span className="pi-icon-tile grid size-8 shrink-0 place-items-center rounded-lg">
                    <Hammer aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0 grow">
                    <p className="font-semibold">{unit}</p>
                    <p className="text-xs text-muted-foreground">{villageName} · {name}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-medium tabular-nums">Lv. {before} → {after}</p>
                    <p className="text-xs text-muted-foreground">{date}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
        <Card className="gap-4 self-start p-4 sm:p-5">
          <div>
            <h3 className="pi-section-title">Monthly summary</h3>
            <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
              <CalendarDays aria-hidden="true" className="size-4" />
              {history.period}
            </p>
          </div>
          <dl className="divide-y">
            {[
              ["Net trophies", `+${formatNumber(trophyGain)}`],
              ["Troops donated", formatNumber(player.donations)],
              ["Troops received", formatNumber(player.received)],
              ["Upgrades completed", history.upgrades.length],
            ].map(([label, total]) => (
              <div key={label} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold tabular-nums">{total}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </div>
  );
}
