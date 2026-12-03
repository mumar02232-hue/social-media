"use client"

import { PostData } from "@/lib/types";
import Link from "next/link";
import { cn, formatRelativeDate } from "@/lib/utils";
import { useSession } from "@/app/(main)/SessionProvider";
import { Media } from "@prisma/client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { MessageSquareText } from "lucide-react";
import { Carousel, CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import UserTooltip from "@/components/UserTooltip";
import UserAvatar from "@/components/UserAvatar";
import PostMoreButton from "@/components/posts/PostMoreButton";
import Linkify from "@/components/Linkify";
import LikeButton from "@/components/posts/LikeButton";
import BookmarkButton from "@/components/posts/BookmarkButton";
import Comments from "@/components/comments/Comments";
import PhotoModal from "@/components/PhotoModal";

interface PostProps {
    post: PostData,
}

export default function Post({ post }: PostProps) {
    const { user } = useSession();

    return (
        <article className="space-y-6 rounded-lg bg-card p-5 shadow-sm">
            <div className="flex justify-between gap-3">
                <div className="flex flex-wrap gap-3">
                    <UserTooltip user={post.user}>
                        <Link href={`/users/${post.user.username}`} >
                            <UserAvatar avatarUrl={post.user.avatarUrl} />
                        </Link>
                    </UserTooltip>
                    <div>
                        <UserTooltip user={post.user}>
                            <Link href={`/users/${post.user.username}`} className="block font font-medium hover:underline" >
                                {post.user.displayName}
                            </Link>
                        </UserTooltip>
                        <Link href={`/posts/${post.id}`} className="block text-sm text-muted-foreground" suppressHydrationWarning>
                            {formatRelativeDate(post.createdAt)}
                        </Link>
                    </div>
                </div>
                {post.user.id === user.id && (
                    <PostMoreButton post={post} className="border-none" />
                )}
            </div>
            <div>
                {post.content?.trim() && (
                    <Linkify>
                        <div className="whitespace-pre-line break-words">
                            {post.content}
                        </div>
                    </Linkify>
                )}
                {!!post.attachments.length && (
                    <MediaPreviews attachments={post.attachments} />
                )}
            </div>
            <div className="py-1">
                <div className="flex justify-between gap-5">
                    <div className="flex items-center gap-5">
                        <LikeButton postId={post.id} initialState={{ likes: post._count.likes, isLikedByUser: post.likes.some(like => like.userId === user.id) }} />
                        <CommentButton post={post} />
                    </div>
                    <BookmarkButton postId={post.id} initialState={{
                        isBookmarkedByUser: post.bookmarks.some(
                            (bookmark) => bookmark.userId === user.id
                        )
                    }} />
                </div>
            </div>
            <div className="pt-2">
                <Comments post={post} />
            </div>
        </article>
    )
}

interface MediaPreviewsProps {
    attachments: Media[],
}

function MediaPreviews({ attachments }: MediaPreviewsProps) {
    const [api, setApi] = useState<CarouselApi>()
    const [current, setCurrent] = useState(0)
    const [openModal, setOpenModal] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        if (!api) {
            return
        }
        setCurrent(api.selectedScrollSnap() + 1)

        api.on("select", () => {
            setCurrent(api.selectedScrollSnap() + 1)
        })
    }, [api])

    useEffect(() => {
        if (openModal) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "auto";
        }
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [openModal]);

    const handleImageClick = (index: number) => {
        setSelectedIndex(index);
        setOpenModal(true);
    };

    const handleCloseModal = () => {
        setOpenModal(false);
    };

    return (
        <>
            {attachments.length > 1 ? (
                <div className="flex justify-center">
                    <Carousel setApi={setApi} className="w-full">
                        <CarouselContent className="flex items-center">
                            {attachments.map((a, i) => (
                                <CarouselItem key={a.id} onClick={() => handleImageClick(i)}>
                                    <MediaPreview key={a.id} media={a} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        {attachments.length > 1 &&
                            <>
                                <CarouselPrevious />
                                <CarouselNext />
                            </>
                        }
                        {attachments.length > 1 && (
                            <div className="absolute bottom-4 right-0 left-0">
                                <div className="flex items-center justify-center gap-2">
                                    {attachments.map((_, i) => (
                                        <div key={i} className={cn("transition-all w-2 h-2 bg-white/50 rounded-full", current === i + 1 && "bg-white")}></div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </Carousel>
                </div>
            ) : (
                <div className="flex flex-col">
                    {attachments.map((a, i) => (
                        <div key={a.id} onClick={() => handleImageClick(i)}>
                            <MediaPreview media={a} />
                        </div>
                    ))}
                </div>
            )}
            {openModal && (
                <PhotoModal
                    attachments={attachments}
                    index={selectedIndex}
                    onClose={handleCloseModal}
                />
            )}
        </>
    )
}

interface MediaPreviewProps {
    media: Media,
}

function MediaPreview({ media }: MediaPreviewProps) {
    if (media.type === "IMAGE") {
        return (
            <Image src={media.url} alt="Attachment" width={500} height={500} className="mx-auto p-2 size-fit max-h-[30rem] rounded-2xl" />
        )
    }

    if (media.type === "VIDEO") {
        return (
            <div>
                <video src={media.url} controls className="mx-auto p-2 size-fit max-h-[30rem] rounded-2xl" />
            </div>
        )
    }

    return (
        <p className="text-destructive">Unsupported media type</p>
    )
}

interface CommentButtonProps {
    post: PostData,
}

function CommentButton({ post }: CommentButtonProps) {
    return (
        <div className="flex items-center gap-2">
            <MessageSquareText className="size-6" />
            <span className="text-base font-medium tabular-nums">
                {post._count.comments}{" "}
                <span className="hidden sm:inline">
                    Comments
                </span>
            </span>
        </div>
    )
}