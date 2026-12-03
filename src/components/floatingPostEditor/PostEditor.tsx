"use client"

import UserAvatar from "@/components/UserAvatar";
import { useSession } from "@/app/(main)/SessionProvider";
import "./styles.css"
import LoadingButton from "@/components/LoadingButton";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageIcon, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useDropzone } from "@uploadthing/react";
import { Carousel, CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import useMediaUpload, { Attachment } from "../posts/editor/useMediaUpload";
import { useSubmitPostMutation } from "../posts/editor/mutations";

interface PostEditorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function PostEditor({ open, onOpenChange }: PostEditorProps) {
    const { user } = useSession();
    const mutation = useSubmitPostMutation();

    const {
        startUpload,
        attachments,
        isUploading,
        uploadProgress,
        removeAttachment,
        reset: resetMediaUploads,
    } = useMediaUpload();

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: startUpload,
    });

    const { ...rootProps } = getRootProps();

    const [input, setInput] = useState<string>("");

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = "50px";
        const scrollHeight = textarea.scrollHeight;
        textarea.style.height = `${Math.min(scrollHeight, 320)}px`;
    }, [input]);

    async function onSubmit() {
        mutation.mutate(
            {
                content: input,
                mediaIds: attachments.map((a) => a.mediaId).filter(Boolean) as string[],
            },
            {
                onSuccess: () => {
                    setInput("");
                    resetMediaUploads();
                    onOpenChange(false);
                },
            }
        );
    }

    function onPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
        const files = Array.from(e.clipboardData.items)
            .filter((item) => item.kind === "file")
            .map((item) => item.getAsFile()) as File[];
        startUpload(files);
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-card gap-3">
                <DialogHeader>
                    <DialogTitle>Add Post</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-5 rounded-2xl">
                    <div className="flex flex-wrap gap-2">
                        <UserAvatar avatarUrl={user.avatarUrl} className="inline" />
                        <div
                            {...rootProps}
                            className="flex-1 w-full rounded-md">
                            <textarea
                                ref={textareaRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onPaste={onPaste}
                                placeholder="What's going on??"
                                className={cn(
                                    "content-scrollbar w-full rounded-md max-h-[20rem] outline-none border-none bg-background px-5 py-3 select-none resize-none",
                                    isDragActive && "outline-primary"
                                )}
                            />
                            <input {...getInputProps()} />
                        </div>
                    </div>
                    {!!attachments.length && (
                        <AttachmentPreviews attachments={attachments} removeAttachment={removeAttachment} />
                    )}
                </div>
                <DialogFooter>
                    <div className="flex justify-end items-center w-full">
                        <div className="flex gap-3 items-center">
                            {isUploading && (
                                <>
                                    <span className="text-sm">{uploadProgress ?? 0}%</span>
                                    <Loader2 className="size-5 animate-spin text-primary" />
                                </>
                            )}
                            <AddAttachmentButton
                                onFilesSelected={startUpload}
                                disabled={isUploading || attachments.length >= 5}
                            />
                            <LoadingButton
                                onClick={onSubmit}
                                loading={mutation.isPending}
                                disabled={
                                    (!input.trim() && !(attachments?.length > 0)) || isUploading
                                }
                                className="min-w-20 rounded-lg">
                                Post
                            </LoadingButton>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


interface AddAttachmentButtonProps {
    onFilesSelected: (file: File[]) => void,
    disabled: boolean
}

function AddAttachmentButton({ onFilesSelected, disabled }: AddAttachmentButtonProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <>
            <Button variant="ghost" size="icon" className="hover:text-primary" disabled={disabled} onClick={() => fileInputRef.current?.click()} >
                <ImageIcon size={20} />
            </Button>
            <input type="file" accept="image/*, video/*" multiple ref={fileInputRef} className="sr-only hidden" onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length) {
                    onFilesSelected(files);
                    e.target.value = "";
                }
            }} />
        </>
    )
}

interface AttachmentPreviewsProps {
    attachments: Attachment[],
    removeAttachment: (fileName: string) => void,
}

function AttachmentPreviews({ attachments, removeAttachment }: AttachmentPreviewsProps) {
    const [api, setApi] = useState<CarouselApi>()
    const [current, setCurrent] = useState(0)

    useEffect(() => {
        if (!api) {
            return
        }
        setCurrent(api.selectedScrollSnap() + 1)

        api.on("select", () => {
            setCurrent(api.selectedScrollSnap() + 1)
        })
    }, [api])

    return (
        <>
            {attachments.length > 1 ? (
                <div className="flex justify-center">
                    <Carousel setApi={setApi} className="w-full">
                        <CarouselContent className="flex items-center">
                            {attachments.map(attachment => (
                                <CarouselItem key={attachment.file.name}>
                                    <AttachmentPreview key={attachment.file.name} attachment={attachment} onRemoveClick={() => removeAttachment(attachment.file.name)} />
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
                    {attachments.map((attachment) => (
                        <AttachmentPreview key={attachment.file.name} attachment={attachment} onRemoveClick={() => removeAttachment(attachment.file.name)} />
                    ))}
                </div>
            )}
        </>
    )
}

interface AttachmentPreviewProps {
    attachment: Attachment,
    onRemoveClick: () => void,
}

function AttachmentPreview({ attachment: { file, isUploading }, onRemoveClick }: AttachmentPreviewProps) {
    const src = URL.createObjectURL(file);

    return (
        <div className={cn("relative mx-auto size-fit", isUploading && "opacity-50")}>
            {file.type.startsWith("image") ? (
                <Image src={src} alt="Attachment preview" width={500} height={500} className="size-fit p-2 max-h-[30rem] rounded-2xl" />
            ) : (
                <video controls className="size-fit p-2 max-h-[30rem] rounded-2xl">
                    <source src={src} type={file.type} />
                </video>
            )}
            {
                !isUploading && (
                    <button onClick={onRemoveClick} className="absolute right-3 top-3 rounded-full bg-foreground p-1.5 text-background transition-colors hover:bg-foreground/60">
                        <X size={20} />
                    </button>
                )
            }
        </div>
    )
}