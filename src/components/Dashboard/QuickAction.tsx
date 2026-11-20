import { ArrowRight, Briefcase, Building2, Users } from 'lucide-react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const actions = [
    { href: '/recruiter/candidates', icon: Users, title: 'Review candidates', description: 'Read applications and share your decisions.' },
    { href: '/recruiter/internships/list', icon: Briefcase, title: 'Manage openings', description: 'Edit, publish, or close your internship listings.' },
    { href: '/recruiter/profile', icon: Building2, title: 'Company profile', description: 'Keep your company details current.' },
];

export default function QuickAction() {
    return <Card className="employer-quick-actions gap-0 py-0">
        <CardHeader className="p-5 pb-2"><CardTitle><h2>Manage your workspace</h2></CardTitle></CardHeader>
        <CardContent className="divide-y divide-border px-5">
            {actions.map(({ href, icon: Icon, title, description }) => <Link key={href} href={href} className="group flex items-start gap-3 py-5 text-text-secondary hover:text-primary">
                <Icon aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 stroke-[1.5]" />
                <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-foreground group-hover:text-primary">{title}</span><span className="mt-1 block text-[13px] leading-5 text-text-secondary">{description}</span></span>
                <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            </Link>)}
        </CardContent>
    </Card>;
}
