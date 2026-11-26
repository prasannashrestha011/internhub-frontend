"use client";

import { Building2, ExternalLink, Pencil, Mail, Briefcase, MapPin, Users, Layers } from "lucide-react";
import { EmployerProfile } from "@/src/types/recruiterProfile";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface Props {
  profile: EmployerProfile;
  onEdit: () => void;
}

export const EmployerProfileCard = ({ profile, onEdit }: Props) => {
  const meta = [
    { icon: Layers, title: "Industry", value: profile.industry },
    { icon: Users, title: "Company size", value: profile.organization_size },
    { icon: MapPin, title: "Location", value: profile.organization_address },
  ].filter(item => item.value);

  return (
    <Card className="w-full gap-0 py-0">
      <CardHeader className="flex flex-col items-start justify-between gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:p-7">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <Avatar className="size-16 shrink-0 rounded-xl after:rounded-xl">
            {profile.organization_logo && <AvatarImage src={profile.organization_logo} alt={profile.organization_name} className="rounded-lg object-contain" />}
            <AvatarFallback className="rounded-xl bg-muted text-text-secondary"><Building2 aria-hidden="true" className="size-6 stroke-[1.5]" /></AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <CardTitle><h2 className="break-words text-2xl font-semibold tracking-tight">{profile.organization_name}</h2></CardTitle>
            {profile.organization_website && <CardDescription className="mt-2"><a href={profile.organization_website} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-2 text-primary underline-offset-4 hover:underline">Visit website<ExternalLink aria-hidden="true" className="size-3.5" /></a></CardDescription>}
          </div>
        </div>
        <Button onClick={onEdit} variant="outline" className="gap-2 px-4"><Pencil aria-hidden="true" className="size-4" />Edit profile</Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 p-5 sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row">
          {meta.length > 0 && (
            <section className="min-w-0 flex-1 border-b border-border pb-6 lg:border-r lg:border-b-0 lg:pr-8 lg:pb-0">
              <h3 className="workspace-section-title">Company details</h3>
              <dl className="mt-4 grid gap-3">
                {meta.map(({ icon: Icon, title, value }) => (
                  <div key={title} className="grid grid-cols-[8rem_1fr] items-baseline gap-3 text-sm">
                    <dt className="flex items-center gap-2 text-text-secondary"><Icon aria-hidden="true" className="size-4 shrink-0" />{title}</dt>
                    <dd className="min-w-0 break-words font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <section className="min-w-0 flex-1">
            <h3 className="workspace-section-title">Company contact</h3>
            <p className="mt-4 break-words font-medium">{profile.user?.full_name || "Employer"}</p>
            {profile.designation && <p className="mt-2 flex items-baseline gap-2 text-text-secondary"><Briefcase aria-hidden="true" className="size-4 shrink-0 self-start mt-0.5" /><span className="min-w-0 break-words">{profile.designation}</span></p>}
            {profile.user?.email && <a href={`mailto:${profile.user.email}`} className="mt-2 inline-flex max-w-full items-baseline gap-2 text-primary underline-offset-4 hover:underline"><Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 self-start" /><span className="min-w-0 break-all">{profile.user.email}</span></a>}
          </section>
        </div>
        {profile.organization_about && <section className="border-t border-border pt-6"><h3 className="workspace-section-title">About the company</h3><p className="mt-3 max-w-prose whitespace-pre-line break-words text-sm leading-7 text-text-secondary">{profile.organization_about}</p></section>}
      </CardContent>
    </Card>
  );
};

export default EmployerProfileCard;
