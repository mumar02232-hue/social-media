import { Metadata } from "next";
import Bookmarks from "./Bookmarks";

export const metadata: Metadata = {
    title: "Bookmarks"
}

export default async function Page() {
    return (
        <div className="content-container w-full max-w-3xl">
            <main className="flex flex-col w-full min-w-0 gap-5">
                <div className="w-full min-w-0 space-y-5">
                    <Bookmarks />
                </div>
            </main>
        </div>
    )
}