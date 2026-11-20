"use client";

import { Building2, ExternalLink, Pencil, Mail, Briefcase, Globe, MapPin, Users, Layers } from "lucide-react";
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
    <Card className="employer-profile-card w-full gap-0 py-0">
      <CardHeader className="flex flex-wrap items-start justify-between gap-5 border-b border-border p-6 sm:p-8">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <Avatar className="size-14 shrink-0 rounded-xl after:rounded-xl">
            {profile.organization_logo && <AvatarImage src={profile.organization_logo} alt={profile.organization_name} className="rounded-lg object-contain" />}
            <AvatarFallback className="rounded-xl bg-muted text-text-secondary"><Building2 aria-hidden="true" className="size-6 stroke-[1.5]" /></AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <CardTitle><h2 className="break-words text-xl font-medium tracking-tight">{profile.organization_name}</h2></CardTitle>
            {profile.organization_website && <CardDescription className="mt-2"><a href={profile.organization_website} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-2 text-primary underline-offset-4 hover:underline"><Globe aria-hidden="true" className="size-4" />Visit website<ExternalLink aria-hidden="true" className="size-3.5" /></a></CardDescription>}
          </div>
        </div>
        <Button onClick={onEdit} variant="outline" className="gap-2 px-4"><Pencil aria-hidden="true" className="size-4" />Edit profile</Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-8 p-6 sm:p-8">
        {meta.length > 0 && <dl className="grid gap-6 sm:grid-cols-3">
          {meta.map(({ icon: Icon, title, value }) => <div key={title} className="min-w-0">
            <dt className="flex items-center gap-2 text-xs text-muted-foreground"><Icon aria-hidden="true" className="size-4 stroke-[1.5]" />{title}</dt>
            <dd className="mt-2 break-words text-sm">{value}</dd>
          </div>)}
        </dl>}
        {profile.organization_about && <section><h3 className="workspace-section-title">About the company</h3><p className="mt-3 max-w-prose whitespace-pre-line text-sm leading-7 text-text-secondary">{profile.organization_about}</p></section>}
        <section className="border-t border-border pt-6">
          <h3 className="workspace-section-title">Company contact</h3>
          <p className="mt-3 text-sm font-medium">{profile.user?.full_name || "Employer"}</p>
          {profile.designation && <p className="mt-2 flex items-center gap-2 text-sm text-text-secondary"><Briefcase aria-hidden="true" className="size-4 shrink-0 stroke-[1.5]" />{profile.designation}</p>}
          {profile.user?.email && <p className="mt-2 flex items-center gap-2 break-all text-sm text-text-secondary"><Mail aria-hidden="true" className="size-4 shrink-0 stroke-[1.5]" />{profile.user.email}</p>}
        </section>
      </CardContent>
    </Card>
  );
};

export default EmployerProfileCard;
