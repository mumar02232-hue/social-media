import { CommentsPage, PostData } from "@/lib/types";
import CommentInput from "./CommentInput";
import { useInfiniteQuery } from "@tanstack/react-query";
import kyInstance from "@/lib/ky";
import Comment from "./Comment";
import { Button } from "../ui/button";
import { Loader2 } from "lucide-react";

interface CommentsProps {
    post: PostData
}

export default function Comments({ post }: CommentsProps) {
    const { data, fetchNextPage, hasNextPage, isFetching, status } = useInfiniteQuery({
        queryKey: ["comments", post.id],
        queryFn: ({ pageParam }) =>
            kyInstance
                .get(
                    `/api/posts/${post.id}/comments`,
                    pageParam ? { searchParams: { cursor: pageParam } } : {},
                )
                .json<CommentsPage>(),
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
        select: (data) => ({
            pages: [...data.pages].reverse(),
            pageParams: [...data.pageParams].reverse(),
        }),
    });

    const comments = data?.pages.flatMap(page => page.comments) || []

    return (
        <div className="space-y-5">
            <CommentInput post={post} />
            <div className="divide-y">
                {comments.map((comment) => (
                    <Comment key={comment.id} comment={comment} />
                ))}
            </div>
            {(status === "pending" || (status === "success" && !comments.length) || (status === "error" && !comments.length)) && (
                <div className="flex items-center justify-center">
                    {status === "pending" && (
                        <Loader2 className="animate-spin" />
                    )}
                    {status === "success" && !comments.length && (
                        <p className="text-muted-foreground">No comment yet.</p>
                    )}
                    {status === "error" && !comments.length && (
                        <p className="text-muted-foreground">An error occured.</p>
                    )}
                </div>
            )}
            {hasNextPage && (
                <Button variant="link" className="mx-auto block" disabled={isFetching} onClick={() => fetchNextPage()}>
                    Load more comments...
                </Button>
            )}
        </div>
    )
}