"use client"

import FollowButton from "@/components/FollowButton";
import InfiniteScrollContainer from "@/components/InfiniteScrollContainer";
import Post from "@/components/posts/Post";
import PostsLoadingSkeleton from "@/components/posts/PostsLoadingSkeleton";
import UserAvatar from "@/components/UserAvatar";
import UserTooltip from "@/components/UserTooltip";
import kyInstance from "@/lib/ky";
import { PostsAndUsersPage } from "@/lib/types"
import { useInfiniteQuery } from "@tanstack/react-query"
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SearchResultsProps {
    query: string,
    userId: string,
}

export default function SearchResults({ query, userId }: SearchResultsProps) {
    const { data, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage, status } = useInfiniteQuery({
        queryKey: ["search-feed", query],
        queryFn: ({ pageParam }) => kyInstance.get(
            "/api/search",
            {
                searchParams: {
                    q: query,
                    ...(pageParam ? {
                        cursor: pageParam
                    } : {})
                }
            }
        ).json<PostsAndUsersPage>(),
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => lastPage.nextCursor?.nextPostCursor || lastPage.nextCursor?.nextUserCursor,
        gcTime: 0,
    });

    const pathname = usePathname();

    const posts = data?.pages.flatMap(page => page.posts) || [];
    const users = data?.pages.flatMap(page => page.users) || [];


    if (status === "pending") {
        return <PostsLoadingSkeleton />;
    }

    if (status === "success" && !posts.length && !users.length && !hasNextPage) {
        return (
            <>
                {
                    pathname === "/search" ?
                        (
                            <p className="text-center text-muted-foreground">
                                Search to find users and related posts.
                            </p>
                        ) : (
                            <p className="text-center text-muted-foreground">
                                No posts or users found.
                            </p>
                        )
                }
            </>
        );
    }

    if (status === "error") {
        return (
            <p className="text-center text-destructive">
                An error occurred while loading posts or users.
            </p>
        );
    }

    return (
        <InfiniteScrollContainer onBottomReached={() => hasNextPage && !isFetching && fetchNextPage()} className="space-y-5">
            {pathname.startsWith("/search") ? (
                <>
                    {!!users.length ? (
                        users.map(user => (
                            <Link key={user.id} href={`/users/${user.username}`} className="group flex items-center justify-between gap-3 rounded-lg bg-card p-3">
                                <div className="flex items-center gap-3">
                                    <UserTooltip user={user} item="SideBar">
                                        <div className="flex items-center gap-3">
                                            <UserAvatar avatarUrl={user.avatarUrl} className="flex-none" />
                                            <div>
                                                <p className="line-clamp-1 break-all font-semibold group-hover:underline">{user.displayName}</p>
                                                <p className="line-clamp-1 break-all text-muted-foreground">@{user.username}</p>
                                            </div>
                                        </div>
                                    </UserTooltip>
                                </div>
                                {user.id !== userId && (
                                    <FollowButton userId={user.id} initialState={{
                                        followers: user._count.followers,
                                        isFollowedByUser: !!user.followers.some(({ followerId }) => followerId === user.id)
                                    }} />
                                )}
                            </Link>
                        ))
                    ) : (
                        <p className="text-center">No user found for the Search.</p>
                    )}
                    <div className="space-y-5">
                        <div className="flex items-center justify-center bg-card rounded-lg py-3 h-10">
                            <h3 className="text-xl font-bold text-center">Related Posts</h3>
                        </div>
                        {!!posts.length ? (
                            <>
                                {!!posts.length && posts.map(post => (
                                    <div key={post.id} className="mb-5">
                                        <Post post={post} />
                                    </div>
                                ))}
                            </>
                        ) : (
                            <p className="text-center py-3">No related post available for Search.</p>
                        )}
                    </div>

                    {isFetchingNextPage && <Loader2 className="mx-auto my-3 animate-spin" />}
                </>
            ) : (
                <>
                    <div className="space-y-5">
                        {!!posts.length ? (
                            <>
                                {!!posts.length && posts.map(post => (
                                    <div key={post.id} className="mb-5">
                                        <Post post={post} />
                                    </div>
                                ))}
                            </>
                        ) : (
                            <p className="text-center py-3">No related post available for Search.</p>
                        )}
                    </div>
                    {isFetchingNextPage && <Loader2 className="mx-auto my-3 animate-spin" />}
                </>
            )}
        </InfiniteScrollContainer >
    );
}