"use client"

import Link from "next/link";
import { bottombarLinks } from "../constants/SideBarLinks";
import { usePathname } from "next/navigation";
import NotificationsButton from "@/app/(main)/NotificationsButton";
import MessagesButton from "@/app/(main)/MessagesButton";
import { UserValues } from "@/app/(main)/UserContext";
import { cn } from "@/lib/utils";

export default function Bottombar() {
    const pathname = usePathname();
    const { username, unreadNotificationsCount: unreadCount, unreadMessagesCount } = UserValues();

    return (
        <section className='bottombar'>
            <div className='bottombar_container'>
                {
                    bottombarLinks.map((link) => {
                        const isActive = link.url === '/'
                            ? pathname === '/'
                            : link.url === 'User'
                                ? pathname === `/users/${username}`
                                : pathname && pathname.startsWith(link.url);

                        if (link.label === "Notifications") {
                            return (
                                <NotificationsButton key={link.label} initialState={{ unreadCount }} isActive={pathname && pathname.startsWith('/notifications')} links_style="bottombar_link" />
                            )
                        }

                        if (link.label === "Messages") {
                            return (
                                <MessagesButton key={link.label} initialState={{ unreadCount: unreadMessagesCount }} isActive={pathname && pathname.startsWith('/messages')} links_style="bottombar_link" />
                            )
                        }

                        return (
                            <Link href={link.url !== 'User' ? link.url : `/users/${username}`} key={link.label} className={cn("bottombar_link", isActive && "bg-primary text-white")} >
                                <link.icon size={28} />
                                <div className='flex items-center max-lg:hidden'>{link.label}</div>
                            </Link>
                        );
                    })
                }
            </div>
        </section>
    )
}