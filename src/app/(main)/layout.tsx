import { redirect } from "next/navigation";
import { validateRequest } from "../auth";
import SessionProvider from "./SessionProvider";
import LeftSidebar from "@/components/shared/LeftSidebar";
import prisma from "@/lib/prisma";
import UserContext from "./UserContext";
import RightSidebar from "@/components/shared/RightSidebar";
import ComponentsDisabler from "@/components/ComponentsDisabler";
import DefaultLayout from "./DefaultLayout";
import { ActiveTabProvider } from "./ActiveTabContext";
import streamServerClient from "@/lib/stream";
import ErrorPage from "./ErrorPage";

export default async function Layout({ children }: { children: React.ReactNode }) {
    const session = await validateRequest()

    if (session.error) {
        return (
            <ErrorPage />
        )
    }

    if (!session.user) {
        redirect("/login");
    }

    const [unreadNotificationsCount, unreadMessagesCount] = await Promise.all([
        prisma.notification.count({
            where: {
                recipientId: session.user.id,
                read: false,
            },
        }),
        (await streamServerClient.getUnreadCount(session.user.id)).total_unread_count,
    ]);

    const userContextValues = {
        username: session.user.username,
        unreadNotificationsCount,
        unreadMessagesCount,
    }

    return (
        <SessionProvider value={session}>
                <main className="flex flex-col">
                    <div className="flex flex-row">
                        <UserContext value={userContextValues}>
                            <LeftSidebar />
                            <ActiveTabProvider>
                                <DefaultLayout>
                                    {children}
                                </DefaultLayout>
                            </ActiveTabProvider>
                            <ComponentsDisabler>
                                <RightSidebar />
                            </ComponentsDisabler>
                        </UserContext>
                    </div>
                </main>
        </SessionProvider>
    )
}