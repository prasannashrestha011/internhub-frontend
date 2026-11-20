import Link from "next/link";


export default function PresenceLinkItem({ label, url, icon }: { label: string; url?: string; icon?: React.ReactNode }) {
    return (
        <div className="flex min-h-11 items-center justify-between gap-3 text-sm">
            <div className="flex shrink-0 items-center gap-2 text-muted-foreground">
                {icon}
                <span className="text-foreground">{label}</span>
            </div>
            {url ? (
                <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 max-w-[150px] truncate py-3 text-[13px] text-text-secondary underline underline-offset-4 hover:text-primary"
                >
                    {url.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
            ) : (
                <Link href="/student/profile/upsert" aria-label={`Add ${label} link`} className="inline-flex min-h-11 items-center whitespace-nowrap px-1 text-[13px] text-text-secondary underline underline-offset-4 hover:text-primary">
                    Add link
                </Link>
            )}
        </div>
    );
}
