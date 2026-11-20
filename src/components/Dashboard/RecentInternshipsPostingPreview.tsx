import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { internshipService } from '@/src/services/internship';
import moment from 'moment';

export default function RecentInternshipsPostingPreview() {
    const { data, isPending, error, refetch } = useQuery({
        queryKey: ['recruiter-internships', 'recent'],
        queryFn: () => internshipService.listRecentInternship(),
    });

    return <Card className="employer-recent-postings min-w-0 gap-0 py-0">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
            <div><CardTitle><h2>Recent internship postings</h2></CardTitle><CardDescription className="mt-1">Your latest published and private openings.</CardDescription></div>
            <Link href="/recruiter/internships/list" className={buttonVariants({ variant: 'ghost' })}>View all <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </CardHeader>
        <CardContent className="p-0">
            {isPending ? <div role="status" className="grid gap-5 p-6" aria-label="Loading recent postings">{[0, 1, 2].map(i => <Skeleton key={i} className="h-14 w-full" />)}</div>
                : error ? <Alert variant="destructive" className="m-5 w-auto"><AlertDescription><p>Recent postings could not be loaded.</p><Button variant="outline" onClick={() => void refetch()}>Try again</Button></AlertDescription></Alert>
                    : !data?.data.length ? <div className="flex flex-col items-start gap-3 p-6"><p className="text-sm text-text-secondary">No internship postings yet.</p><Link href="/recruiter/internships/create" className={buttonVariants({ variant: 'outline' })}>Create your first internship <ArrowRight aria-hidden="true" className="size-4" /></Link></div>
                        : <div className="divide-y divide-border">{data.data.map(internship => <Link key={internship.id} href={`/recruiter/internships/list/${internship.id}`} className="employer-posting-row flex min-w-0 items-center justify-between gap-4 p-5 transition-colors hover:bg-muted motion-reduce:transition-none sm:p-6">
                            <span className="min-w-0"><span className="flex flex-wrap items-center gap-2"><span className="text-sm font-medium">{internship.title}</span><Badge variant="outline" className="capitalize">{internship.status}</Badge></span><span className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground"><span className="capitalize">{internship.internship_type}</span><span>Posted {moment(internship.created_at).fromNow()}</span></span></span>
                            <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-text-secondary" />
                        </Link>)}</div>}
        </CardContent>
    </Card>;
}
