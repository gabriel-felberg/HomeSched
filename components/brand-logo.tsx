import Image from "next/image";

const logoUrl = "/homesched-logo-trimmed.png";

export function BrandLogo({ className = "h-11 w-36", priority = false }: { className?: string; priority?: boolean }) {
  return <span className={`relative inline-block shrink-0 ${className}`}>
    <Image src={logoUrl} alt="HomeSched" fill unoptimized priority={priority} sizes="(max-width: 640px) 144px, 176px" className="object-contain object-left" />
  </span>;
}
