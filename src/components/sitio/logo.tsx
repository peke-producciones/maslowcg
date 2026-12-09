import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ variante = "navy", className, enlace = true }: { variante?: "navy" | "plata"; className?: string; enlace?: boolean }) {
  const img = (
    <Image
      src={variante === "navy" ? "/marca/logo-horizontal-navy.png" : "/marca/logo-horizontal-plata.png"}
      alt="Maslow Consulting Group"
      width={960}
      height={258}
      priority
      sizes="200px"
      className={cn("h-10 w-auto sm:h-11", className)}
    />
  );
  return enlace ? (
    <Link href="/" aria-label="Maslow Consulting Group — Inicio" className="inline-flex shrink-0">
      {img}
    </Link>
  ) : img;
}
