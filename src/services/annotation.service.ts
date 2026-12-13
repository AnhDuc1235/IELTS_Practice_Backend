import { prisma } from "../utils/prisma";
import { AnnotationType } from "../generated/prisma/client";
import { AnnotationSyncItemDto, CreateAnnotationDto, UpdateAnnotationDto } from "../types/annotation.type";

const MAX_ANNOTATIONS_PER_ATTEMPT = 500;
const MAX_SELECTED_TEXT = 1000;
const MAX_NOTE_TEXT = 5000;

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const int = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
};
// Vùng trong part: chữ thường, số, '-', '_' (tối đa 40 ký tự); sai định dạng -> 'main'
const zoneOf = (v: unknown): string =>
  typeof v === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : "main";
const colorOrNull = (v: unknown): string | null =>
  typeof v === "string" && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : null;

export const annotationService = {
  async getAnnotations(attemptId: bigint, partId?: bigint) {
    return prisma.annotation.findMany({
      where: {
        attemptId,
        ...(partId ? { partId } : {}),
      },
      orderBy: { createdAt: "asc" },
    });
  },

  async createAnnotation(userId: string, data: CreateAnnotationDto) {
    const attemptId = BigInt(data.attemptId);
    const partId = BigInt(data.partId);

    // Xác thực attempt thuộc về user
    const attempt = await prisma.attempt.findFirst({
      where: { id: attemptId, userId },
    });
    if (!attempt) {
      throw new Error("Attempt not found or unauthorized");
    }

    return prisma.annotation.create({
      data: {
        attemptId,
        partId,
        type: data.type,
        startOffset: Number(data.startOffset || 0),
        endOffset: Number(data.endOffset || 0),
        selectedText: data.selectedText || "",
        noteText: data.noteText || null,
        color: data.color || "#ffeb3b",
        zone: zoneOf(data.zone),
        startX: num(data.startX),
        startY: num(data.startY),
        endX: num(data.endX),
        endY: num(data.endY),
      },
    });
  },

  async updateAnnotation(userId: string, id: bigint, data: UpdateAnnotationDto) {
    const annotation = await prisma.annotation.findFirst({
      where: { id, attempt: { userId } },
    });
    if (!annotation) {
      throw new Error("Annotation not found or unauthorized");
    }

    return prisma.annotation.update({
      where: { id },
      data: {
        ...(data.noteText !== undefined && { noteText: data.noteText }),
        ...(data.color !== undefined && { color: data.color }),
        ...(data.startX !== undefined && { startX: num(data.startX) }),
        ...(data.startY !== undefined && { startY: num(data.startY) }),
        ...(data.endX !== undefined && { endX: num(data.endX) }),
        ...(data.endY !== undefined && { endY: num(data.endY) }),
      },
    });
  },

  async deleteAnnotation(userId: string, id: bigint) {
    const annotation = await prisma.annotation.findFirst({
      where: { id, attempt: { userId } },
    });
    if (!annotation) {
      throw new Error("Annotation not found or unauthorized");
    }

    await prisma.annotation.delete({ where: { id } });
    return true;
  },

  /**
   * Autosave: thay thế TOÀN BỘ annotation của attempt bằng danh sách client gửi lên (trong 1 transaction).
   * Annotation có partId không thuộc đề thi của attempt, hoặc sai type, sẽ bị bỏ qua.
   */
  async replaceForAttempt(attemptId: bigint, testId: bigint, items: AnnotationSyncItemDto[]) {
    const parts = await prisma.testPart.findMany({ where: { testId }, select: { id: true } });
    const validPartIds = new Set(parts.map((p) => p.id.toString()));

    const rows = items
      .slice(0, MAX_ANNOTATIONS_PER_ATTEMPT)
      .filter((a) => a && validPartIds.has(String(a.partId)) && (a.type === "HIGHLIGHT" || a.type === "NOTE"))
      .map((a) => ({
        attemptId,
        partId: BigInt(String(a.partId)),
        type: a.type as AnnotationType,
        startOffset: int(a.startOffset),
        endOffset: int(a.endOffset),
        selectedText: String(a.selectedText ?? "").slice(0, MAX_SELECTED_TEXT),
        noteText: a.noteText ? String(a.noteText).slice(0, MAX_NOTE_TEXT) : null,
        color: colorOrNull(a.color),
        zone: zoneOf(a.zone),
        startX: num(a.startX),
        startY: num(a.startY),
        endX: num(a.endX),
        endY: num(a.endY),
      }));

    await prisma.$transaction([
      prisma.annotation.deleteMany({ where: { attemptId } }),
      ...(rows.length > 0 ? [prisma.annotation.createMany({ data: rows })] : []),
    ]);
    return rows.length;
  },
};
