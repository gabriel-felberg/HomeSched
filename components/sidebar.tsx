"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, MapPinned, Route, Users } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SignOutButton } from "./sign-out-button";

const links = [
  { href: "/painel", label: "Visão geral", icon: LayoutDashboard },
  { href: "/painel/clientes", label: "Clientes", icon: Users },
  { href: "/painel/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/painel/rotas", label: "Rotas", icon: Route },
  { href: "/painel/mapa", label: "Mapa", icon: MapPinned },
];

export function Sidebar() {
  const pathname = usePathname();

  return <aside className="panel-sidebar">
    <Link href="/painel" className="panel-logo" aria-label="HomeSched, painel"><BrandLogo className="h-12 w-40" priority /></Link>
    <div className="panel-account-label"><span className="panel-account-dot"/>Área de trabalho</div>
    <nav aria-label="Navegação administrativa" className="panel-nav">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/painel" ? pathname === href : pathname.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`panel-nav-link${active ? " is-active" : ""}`}>
          <span className="panel-nav-icon"><Icon size={19}/></span><span>{label}</span>{active && <span className="panel-nav-active-dot"/>}
        </Link>;
      })}
    </nav>
    <div className="panel-sidebar-bottom">
      <Link href="/" className="panel-site-link">Conhecer o HomeSched <span aria-hidden="true">↗</span></Link>
      <SignOutButton />
    </div>
  </aside>;
}
