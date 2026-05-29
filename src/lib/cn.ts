import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Same helper as the web app — merges conditional class lists and dedupes
// conflicting Tailwind utilities. Works with NativeWind's className strings.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
