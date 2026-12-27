import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

type Props = {
  href: string;
  variant?: "primary" | "ghost";
  className?: string;
  children: React.ReactNode;
};

export function buttonClasses(variant: "primary" | "ghost" = "primary", className?: string) {
  return cn(
    "inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-fg px-7 font-display text-lg font-semibold transition-colors duration-200",
    variant === "primary" && "bg-fg text-bg hover:bg-transparent hover:text-fg",
    variant === "ghost" && "text-fg hover:bg-fg hover:text-bg",
    className,
  );
}

export function Button({ href, variant = "primary", className, children }: Props) {
  return (
    <Link href={href} className={buttonClasses(variant, className)}>
      {children}
    </Link>
  );
}

/** Plain anchor styled as a Button, for files (a locale-prefixed Link would break the URL). */
export function DownloadButton({ href, variant = "ghost", className, children }: Props) {
  return (
    <a href={href} download className={buttonClasses(variant, className)}>
      {children}
    </a>
  );
}
