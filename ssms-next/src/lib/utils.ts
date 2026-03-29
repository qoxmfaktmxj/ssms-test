import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function buildScopedWhere<T extends Record<string, unknown>>(
  enterCd: string,
  where?: T,
) {
  if (!where || Object.keys(where).length === 0) {
    return { enterCd } as T & { enterCd: string };
  }

  return {
    AND: [where, { enterCd }],
  } as unknown as T & { enterCd: string };
}

export function getClientIp(headerValue: string | null) {
  if (!headerValue) {
    return undefined;
  }

  return headerValue.split(",")[0]?.trim() || undefined;
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
