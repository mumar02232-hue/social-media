"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, X } from "lucide-react";
import { Media } from "@prisma/client";
import { useImagePan } from "@/hooks/useImagePan";
import Image from "next/image";

interface PhotoModalProps {
    attachments: Media[];
    index: number | 0;
    onClose: () => void;
}

export default function PhotoModal({
    attachments,
    index,
    onClose,
}: PhotoModalProps) {
    const [scale, setScale] = useState(1);
    const [selectedIndex, setSelectedIndex] = useState(index);
    const containerRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLDivElement>(null);

    const { handleMouseDown, handleTouchStart, position } = useImagePan({
        enabled: scale > 1,
        imageRef,
        containerRef,
        scale,
    });

    const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));
    const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 1));
    const handleDoubleClick = () => setScale((prev) => (prev > 1 ? 1 : 2));

    const selectedAttachment = attachments[selectedIndex];
    const isZoomedOut = scale === 1;

    const onPrevious = () => setSelectedIndex((prevIndex) => (prevIndex + 1) % attachments.length);
    const onNext = () => setSelectedIndex((prevIndex) => (prevIndex - 1 + attachments.length) % attachments.length);

    useEffect(() => {
        setScale(1);
    }, [selectedIndex]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
            <div
                ref={containerRef}
                className="absolute inset-0 flex items-center justify-center overflow-hidden"
            >
                <div
                    ref={imageRef}
                    className="relative cursor-move"
                    style={{
                        transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                        transition: scale === 1 ? "transform 0.2s ease-out" : "none",
                    }}
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleTouchStart}
                    onDoubleClick={handleDoubleClick}
                >
                    <MediaPreview media={selectedAttachment} />
                </div>
            </div>

            {/* Navigation Controls */}
            {attachments.length > 1 && (<>
                <button
                    onClick={onPrevious}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 p-2 rounded-full hover:bg-opacity-75 transition-colors"
                    aria-label="Previous photo">
                    <ChevronLeft className="w-6 h-6 text-white" />
                </button>

                <button
                    onClick={onNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 p-2 rounded-full hover:bg-opacity-75 transition-colors"
                    aria-label="Next photo"
                >
                    <ChevronRight className="w-6 h-6 text-white" />
                </button>
            </>
            )}

            {/* Zoom Controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-4">
                <button
                    onClick={handleZoomOut}
                    disabled={isZoomedOut}
                    className={`bg-black bg-opacity-50 p-2 rounded-full transition-colors ${isZoomedOut ? "opacity-50 cursor-not-allowed" : "hover:bg-opacity-75"}`}
                    aria-label="Zoom out"
                >
                    <ZoomOut className="w-6 h-6 text-white" />
                </button>
                <button
                    onClick={handleZoomIn}
                    className="bg-black bg-opacity-50 p-2 rounded-full hover:bg-opacity-75 transition-colors"
                    aria-label="Zoom in"
                >
                    <ZoomIn className="w-6 h-6 text-white" />
                </button>
            </div>

            <button
                onClick={onClose}
                className="absolute top-4 right-4 bg-black bg-opacity-50 p-2 rounded-full hover:bg-opacity-75 transition-colors"
                aria-label="Close fullscreen view"
            >
                <X className="w-6 h-6 text-white" />
            </button>
        </div>
    );
}

interface MediaPreviewProps {
    media: Media,
}

function MediaPreview({ media }: MediaPreviewProps) {
    if (media.type === "IMAGE") {
        return (
            <Image
                src={media.url}
                alt="Attachment"
                className="select-none w-auto h-auto max-w-[90vw] max-h-[90vh] object-contain rounded-md"
            />
        )
    }

    if (media.type === "VIDEO") {
        return (
            <video
                src={media.url}
                controls
                className="max-w-[90vw] max-h-[90vh] rounded-md"
            />
        )
    }

    return (
        <p className="text-destructive">Unsupported media type</p>
    )
}