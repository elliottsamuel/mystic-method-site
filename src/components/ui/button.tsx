import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "choice" | "ink" | "quiet";
};

export function Button({ className, variant = "ink", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-60",
        variant === "ink" && "bg-primary px-6 py-3 text-primary-foreground hover:-translate-y-0.5",
        variant === "quiet" && "px-4 py-3 text-foreground hover:bg-muted",
        variant === "choice" && "choice-shape min-h-28 w-full px-5 py-6 text-center text-lg text-primary-foreground hover:-translate-y-1",
        className,
      )}
      {...props}
    />
  );
}