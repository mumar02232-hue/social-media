import { useToast } from "@/hooks/use-toast";
import { PostsPage } from "@/lib/types";
import { InfiniteData, QueryFilters, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { deletePost } from "./actions";
import { useSession } from "@/app/(main)/SessionProvider";

export function useDeletePostMutation() {
    const { toast } = useToast()
    const queryClient = useQueryClient()
    const { user } = useSession();
    const router = useRouter();
    const pathName = usePathname();

    const mutation = useMutation({
        mutationFn: deletePost,
        onSuccess: async (deletedPost) => {
            const queryFilter = {
                queryKey: ["post-feed"], predicate(query) {
                    return (query.queryKey.includes("for-you") && query.queryKey.includes("all-posts")) || (query.queryKey.includes("user-posts") && query.queryKey.includes(user.id))
                }
            } satisfies QueryFilters;
            await queryClient.cancelQueries(queryFilter)
            queryClient.setQueriesData<InfiniteData<PostsPage, string | null>>(
                queryFilter,
                (oldData) => {
                    if (!oldData) return;
                    return {
                        pageParams: oldData.pageParams,
                        pages: oldData.pages.map(page => ({
                            nextCursor: page.nextCursor,
                            posts: page.posts.filter(p => p.id !== deletedPost.id),
                        }))
                    }
                }
            )

            toast({
                description: "Post deleted"
            })

            if (pathName === `/posts/${deletedPost.id}`) {
                router.push(`/users/${deletedPost.user.username}`)
            }
        },
        onError(error) {
            console.error(error)
            toast({
                variant: "destructive",
                description: "Failed to delete Post. Please try again.",
            })
        }
    });

    return mutation;

}