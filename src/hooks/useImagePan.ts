"use client";

import { useState, useEffect, RefObject } from 'react';

interface UseImagePanProps {
  enabled: boolean;
  imageRef: RefObject<HTMLDivElement>;
  containerRef: RefObject<HTMLDivElement>;
  scale: number;
}

interface Position {
  x: number;
  y: number;
}

export function useImagePan({ enabled, imageRef, containerRef, scale }: UseImagePanProps) {
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState<Position>({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) {
      setPosition({ x: 0, y: 0 });
    }
  }, [enabled]);

  const calculateBounds = (newX: number, newY: number): Position => {
    if (!imageRef.current || !containerRef.current) return { x: newX, y: newY };

    const image = imageRef.current;
    const container = containerRef.current;
    
    const imageRect = image.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const maxX = (imageRect.width * (scale - 1)) / 2;
    const maxY = (imageRect.height * (scale - 1)) / 2;

    return {
      x: Math.min(Math.max(newX, -maxX), maxX),
      y: Math.min(Math.max(newY, -maxY), maxY),
    };
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging || !enabled) return;

    const deltaX = clientX - startPos.x;
    const deltaY = clientY - startPos.y;

    const newPosition = calculateBounds(
      position.x + deltaX,
      position.y + deltaY
    );

    setPosition(newPosition);
    setStartPos({ x: clientX, y: clientY });
  };

  const handleMouseMove = (e: MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  const handleEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, position, startPos]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!enabled) return;
    e.preventDefault();
    setIsDragging(true);
    setStartPos({ x: e.clientX, y: e.clientY });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!enabled) return;
    const touch = e.touches[0];
    setIsDragging(true);
    setStartPos({ x: touch.clientX, y: touch.clientY });
  };

  return {
    position,
    handleMouseDown,
    handleTouchStart,
  };
}