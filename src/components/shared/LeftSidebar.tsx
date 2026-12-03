"use client"

import Link from "next/link";
import { sidebarLinks } from "../constants/SideBarLinks";
import UserButton from "../UserButton";
import { usePathname } from "next/navigation";
import MessagesButton from "@/app/(main)/MessagesButton";
import NotificationsButton from "@/app/(main)/NotificationsButton";
import { UserValues } from "@/app/(main)/UserContext";
import FloatingPostButton from "../floatingPostEditor/FloatingPostButton";
import { cn } from "@/lib/utils";

export default function LeftSidebar() {
    const pathname = usePathname();
    const { username, unreadNotificationsCount: unreadCount, unreadMessagesCount } = UserValues();

    return (
        <section className='custom-scrollbar leftsidebar'>
            <div className='flex items-center'>
                <Link href="/" className="flex items-center px-3">
                    <div className="w-5"></div>
                    <p className="text-heading3-bold max-lg:hidden">
                        App
                    </p>
                </Link>
            </div>
            <div className='flex w-full flex-1 flex-col py-5 gap-4 px-4'>
                {
                    sidebarLinks.map((link) => {
                        const isActive = link.url === '/'
                            ? pathname === '/'
                            : link.url === 'User'
                                ? pathname === `/users/${username}`
                                : pathname && pathname.startsWith(link.url);

                        if (link.label === "Notifications") {
                            return (
                                <NotificationsButton key={link.label} initialState={{ unreadCount }} isActive={pathname && pathname.startsWith('/notifications')} links_style="leftsidebar_link"/>
                            )
                        }

                        if (link.label === "Messages") {
                            return (
                                <MessagesButton key={link.label} initialState={{ unreadCount: unreadMessagesCount }} isActive={pathname && pathname.startsWith('/messages')} links_style="leftsidebar_link"/>
                            )
                        }

                        return (
                            <Link href={link.url !== 'User' ? link.url : `/users/${username}`} key={link.label} className={cn("leftsidebar_link",isActive && "bg-primary text-white")} >
                                <link.icon size={28} />
                                <div className='flex items-center max-lg:hidden'>{link.label}</div>
                            </Link>
                        );
                    })
                }
                <FloatingPostButton />
            </div>

            <div className='bottom-0 flex justify-center'>
                <UserButton />
            </div>
        </section>
    )
}