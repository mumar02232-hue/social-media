"use client"

import kyInstance from "@/lib/ky"
import { NotificationCountInfo } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { Bell } from "lucide-react"
import Link from "next/link"

interface NotificationsButtonProps {
    initialState: NotificationCountInfo,
    isActive: boolean | string,
    links_style: string,
}

export default function NotificationsButton({ initialState, isActive, links_style }: NotificationsButtonProps) {
    const { data } = useQuery({
        queryKey: ["unread-notification-count"],
        queryFn: () => kyInstance.get("/api/notifications/unread-count").json<NotificationCountInfo>(),
        initialData: initialState,
        refetchInterval: 60 * 1000,
    })

    return (
        <>
            <Link href="/notifications" className={cn(links_style, isActive && "bg-primary text-white")} >
                <div className="relative">
                    <Bell size={28} />
                    {
                        !!data.unreadCount && (
                            <span className="absolute -right-2 -top-2 rounded-full bg-primary px-2 text-xs font-medium tabular-nums text-primary-foreground">
                                {data.unreadCount}
                            </span>
                        )
                    }
                </div>
                <div className='flex items-center max-lg:hidden'>Notifications</div>
            </Link>
        </>
    )
}