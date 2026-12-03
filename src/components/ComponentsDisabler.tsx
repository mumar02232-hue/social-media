"use client"

import { usePathname } from "next/navigation";

export default function ComponentsDisabler({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return pathname !== "/messages" ? <>{children}</> : <></>
}