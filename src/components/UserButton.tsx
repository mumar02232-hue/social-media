"use client"

import { useSession } from "@/app/(main)/SessionProvider"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "./ui/dropdown-menu";
import UserAvatar from "./UserAvatar";
import { Check, LogOutIcon, Monitor, Moon, PlusCircle, Sun } from "lucide-react";
import { logout } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "./ui/button";
import PostEditor from "./floatingPostEditor/PostEditor";

interface UserButtonProps {
    className?: string
}

export default function UserButton({ className }: UserButtonProps) {
    const { user } = useSession();

    const { theme, setTheme } = useTheme();

    const queryClient = useQueryClient();

    const [showDialog, setShowDialog] = useState(false);

    return (
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <button className={cn("flex-none rounded-full outline-none hover:bg-card/80 backdrop-blur-sm p-1", className)}>
                        <div className="flex items-center justify-center">
                            <UserAvatar avatarUrl={user.avatarUrl} size={40} />
                            <div className="hidden lg:flex text-center items-center justify-center px-2">
                                {user.username}
                            </div>
                        </div>
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-background/75 backdrop-blur-sm">
                    <div className="hidden max-md:flex px-2 py-1.5">
                        <Button onClick={() => setShowDialog(true)} className="rounded-lg gap-2" >
                            <PlusCircle size={28} />
                            <div className='flex items-center text-base font-medium'>Add Post</div>
                        </Button>
                    </div>
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                            <Monitor className="mr-2 size-4" />
                            Theme
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                            <DropdownMenuSubContent>
                                <DropdownMenuItem onClick={() => setTheme("system")} >
                                    <Monitor className="mr-2 size-4" />
                                    System Default
                                    {theme === "system" && <Check className="ms-2 size-4" />}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setTheme("light")} >
                                    <Sun className="mr-2 size-4" />
                                    Light Mode
                                    {theme === "light" && <Check className="ms-2 size-4" />}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setTheme("dark")} >
                                    <Moon className="mr-2 size-4" />
                                    Dark Mode
                                    {theme === "dark" && <Check className="ms-2 size-4" />}
                                </DropdownMenuItem>
                            </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                    </DropdownMenuSub>
                    <DropdownMenuItem onClick={() => {
                        queryClient.clear();
                        logout();
                    }}>
                        <LogOutIcon className="mr-2 size-4" />
                        Logout
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <PostEditor open={showDialog} onOpenChange={setShowDialog} />
        </>
    )
}