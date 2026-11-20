export default function MetricCard({ title, value, subtitle, badge }: {
    title: string;
    value: string | number;
    subtitle: string;
    badge?: string;
}) {
    return (
        <div className="grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(3ch,auto)] sm:py-2">
            <h3 className="text-sm font-medium">{title}</h3>
            <p className="text-[13px] text-muted-foreground">
                {subtitle}
                {badge ? <span className="block">{badge}</span> : null}
            </p>
            <strong className="col-start-2 row-span-2 row-start-1 text-right text-[26px] leading-none font-medium tabular-nums sm:col-start-3 sm:row-span-1">{value}</strong>
        </div>
    );
}
