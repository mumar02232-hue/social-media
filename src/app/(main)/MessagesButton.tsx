"use client"

import kyInstance from "@/lib/ky";
import { MessageCountInfo } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import Link from "next/link";

interface MessagesButtonProps {
    initialState: MessageCountInfo,
    isActive: boolean | string,
    links_style: string,
    isSidebarLink?: boolean | false,
}

export default function MessagesButton({ initialState, isActive, links_style, isSidebarLink }: MessagesButtonProps) {
    const { data } = useQuery({
        queryKey: ["unread-messages-count"],
        queryFn: () =>
            kyInstance.get("/api/messages/unread-count").json<MessageCountInfo>(),
        initialData: initialState,
        refetchInterval: 60 * 1000,
    });

    return (
        <Link href="/messages" className={cn(links_style, isActive && "bg-primary text-white")} >
            {isSidebarLink && isActive && <div className="w-2 h-7 rounded-full bg-white absolute -left-[0.2rem]"></div>}
            <div className="relative">
                <Mail size={28} />
                {
                    !!data.unreadCount && (
                        <span className="absolute -right-2 -top-2 rounded-full bg-primary px-2 text-xs font-medium tabular-nums text-primary-foreground">
                            {data.unreadCount}
                        </span>
                    )
                }
            </div>
            <div className='flex items-center max-lg:hidden'>Messages</div>
        </Link>
    )
}