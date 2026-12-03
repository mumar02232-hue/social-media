import { Metadata } from "next"
import SearchResults from "./SearchResults"
import { validateRequest } from "@/app/auth"

interface PageProps {
    searchParams: {
        q: string
    }
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
    const { q } = await searchParams;
    const query = q !== undefined ? `Search result for ${q}` : "Search"
    return {
        title: query,
    }
}

export default async function Page({ searchParams }: PageProps) {
    const { q } = await searchParams;
    const { user } = await validateRequest();

    return (
        <div className="content-container w-full max-w-3xl">
            <main className="flex flex-col w-full min-w-0 gap-5">
                <div className="w-full min-w-0 space-y-5">
                    <SearchResults query={q} userId={user ? user.id : ""} />
                </div>
            </main>
        </div>
    )
}