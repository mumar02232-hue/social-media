"use client"

import { PostData } from "@/lib/types";
import Link from "next/link";
import UserAvatar from "../UserAvatar";
import { cn, formatRelativeDate } from "@/lib/utils";
import { useSession } from "@/app/(main)/SessionProvider";
import PostMoreButton from "./PostMoreButton";
import Linkify from "../Linkify";
import UserTooltip from "../UserTooltip";
import { Media } from "@prisma/client";
import Image from "next/image";
import LikeButton from "./LikeButton";
import BookmarkButton from "./BookmarkButton";
import { useEffect, useState } from "react";
import { MessageSquareText } from "lucide-react";
import Comments from "../comments/Comments";
import { Carousel, CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { useRouter } from "next/navigation";
import PhotoModal from "../PhotoModal";

interface PostProps {
    post: PostData,
}

export default function Post({ post }: PostProps) {
    const router = useRouter();
    const { user } = useSession();
    const [showComments, setShowComments] = useState(false)

    return (
        <article className="space-y-6 rounded-lg bg-card py-5 shadow-sm hover:cursor-pointer" onClick={() => router.push(`/posts/${post.id}`)}>
            <div className="flex justify-between gap-3 px-5">
                <div className="flex flex-wrap gap-3" onClick={(e) => e.stopPropagation()}>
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
                        <div className="block text-sm text-muted-foreground" suppressHydrationWarning>
                            {formatRelativeDate(post.createdAt)}
                        </div>
                    </div>
                </div>
                {post.user.id === user.id && (
                    <div onClick={(e) => e.stopPropagation()}>
                        <PostMoreButton post={post} className="border-none" />
                    </div>
                )}
            </div>
            <div className="hover:cursor-default px-5" onClick={(e) => e.stopPropagation()} >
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
            <div className="py-1 px-5">
                <div className="flex justify-between gap-5">
                    <div className="flex items-center gap-5" onClick={(e) => e.stopPropagation()}>
                        <LikeButton postId={post.id} initialState={{ likes: post._count.likes, isLikedByUser: post.likes.some(like => like.userId === user.id) }} />
                        <CommentButton post={post} onClick={() => setShowComments(!showComments)} showComment={showComments} />
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                        <BookmarkButton postId={post.id} initialState={{
                            isBookmarkedByUser: post.bookmarks.some(
                                (bookmark) => bookmark.userId === user.id
                            )
                        }} />
                    </div>
                </div>
            </div>
            {showComments &&
                <div className="pt-2 px-5" onClick={(e) => e.stopPropagation()}>
                    <Comments post={post} />
                </div>
            }
        </article >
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
    onClick: () => void,
    showComment: boolean,
}

function CommentButton({ post, onClick, showComment }: CommentButtonProps) {
    return (
        <button onClick={onClick} className="flex items-center gap-2">
            <MessageSquareText className={cn("size-6", { "text-primary": showComment })} />
            <span className="text-base font-medium tabular-nums">
                {post._count.comments}{" "}
                <span className="hidden sm:inline">
                    Comments
                </span>
            </span>
        </button>
    )
}