"use client"

import ContentTopbar from "../../components/shared/ContentTopbar";
import Topbar from "@/components/shared/Topbar";
import Bottombar from "@/components/shared/Bottombar";
import { useActiveTab } from "./ActiveTabContext";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getTabTitle } from "@/components/constants/TabTitles";
import { useSession } from "./SessionProvider";
import ErrorPage from "./ErrorPage";

export default function DefaultLayout({ children }: { children: React.ReactNode }) {
    const { activeTab, setActiveTab } = useActiveTab();

    const pathname = usePathname();

    useEffect(() => setActiveTab("for-you"), [pathname, setActiveTab])

    const title = pathname.startsWith("/users/") ? pathname.split("/")[2] : getTabTitle(pathname.split("/")[1]);

    const { error } = useSession();

    if (error) {
        return (
            <section className="main-container">
                <ErrorPage />
            </section>
        )
    }

    return (
        <section className="main-container">
            <Topbar activeTab={activeTab} setActiveTab={setActiveTab} title={title} />
            <ContentTopbar activeTab={activeTab} setActiveTab={setActiveTab} title={title} />
            {children}
            <Bottombar />
        </section>
    );
}