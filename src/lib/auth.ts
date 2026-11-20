import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { sessionResponse } from "../schemas/session";

type Role = z.infer<typeof sessionResponse>["data"]["role"];

// Deduplicate layout and page checks within this render, never across users.
const getCurrentUser = cache(async () => {
    const token = (await cookies()).get("access_token")?.value;
    if (!token) redirect("/login");

    const apiUrl = process.env.API_INTERNAL_URL
        ?? process.env.NEXT_PUBLIC_API_URL
        ?? "http://localhost:8080/api/v1";
    const response = await fetch(`${apiUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
    });

    // shortcut: expired access tokens require sign-in, add cookie refresh when session renewal is implemented.
    if (response.status === 401) redirect("/login");
    if (response.status === 403) notFound();
    if (!response.ok) throw new Error("Unable to verify your session");

    return sessionResponse.parse(await response.json()).data;
});

export async function requireUser(role: Role) {
    const user = await getCurrentUser();
    if (user.role !== role) notFound();
    return user;
}
