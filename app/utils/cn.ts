import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges conditional class lists and resolves Tailwind CSS utility conflicts.
 */
export function cn(...classInputs: ClassValue[]): string {
  return twMerge(clsx(classInputs));
}
