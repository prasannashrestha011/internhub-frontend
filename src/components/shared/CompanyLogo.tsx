import { Building2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function CompanyLogo({ src, name, className }: { src?: string; name?: string; className?: string }) {
    const initials = name?.trim().split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase()).join("");

    return (
        <Avatar aria-hidden="true" className={cn("size-10 rounded-md after:rounded-md", className)}>
            {src && <AvatarImage src={src} alt="" className="rounded-md object-contain" />}
            <AvatarFallback className="rounded-md bg-comfy-raised font-semibold text-comfy-secondary">
                {initials || <Building2 className="size-5" />}
            </AvatarFallback>
        </Avatar>
    );
}
