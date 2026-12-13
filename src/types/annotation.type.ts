import { AnnotationType } from "../generated/prisma/client";

export interface CreateAnnotationDto {
  attemptId: string | number;
  partId: string | number;
  type: AnnotationType;
  startOffset?: number;
  endOffset?: number;
  selectedText?: string;
  noteText?: string | null;
  color?: string | null;
  zone?: string | null;
  startX?: number | null;
  startY?: number | null;
  endX?: number | null;
  endY?: number | null;
}

export interface UpdateAnnotationDto {
  noteText?: string | null;
  color?: string | null;
  zone?: string | null;
  startX?: number | null;
  startY?: number | null;
  endX?: number | null;
  endY?: number | null;
}

// Một annotation trong payload autosave (không có attemptId, server tự gán)
export interface AnnotationSyncItemDto {
  partId: string | number;
  type: AnnotationType | string;
  startOffset?: number;
  endOffset?: number;
  selectedText?: string;
  noteText?: string | null;
  color?: string | null;
  zone?: string | null;
  startX?: number | null;
  startY?: number | null;
  endX?: number | null;
  endY?: number | null;
}
