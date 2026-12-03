"use client"

import { useRouter } from "next/navigation"
import { Input } from "./ui/input";
import { SearchIcon } from "lucide-react";

export default function SearchField() {
    const router = useRouter();

    function handleSubmit(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault();
        const form = e.currentTarget;
        const searchQuery = (form.searchQuery as HTMLInputElement).value.trim();
        if(!searchQuery) return;
        router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
    }
    
    return (
        <form onSubmit={handleSubmit} method="GET" action="/search" >
            <div className="flex relative">
                <Input name="searchQuery" placeholder="Search" className="rounded-full pe-10 border-none bg-card" />
                <SearchIcon className="absolute right-3 top-1/2 size-5 -translate-y-1/2 transform text-muted-foreground" />
            </div>
        </form>
    )
}