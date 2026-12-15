import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  Check,
  MapPinned,
  Route,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export const metadata: Metadata = {
  title: "HomeSched | Organize seus serviços de limpeza",
  description:
    "Conheça o HomeSched: clientes, agenda e organização dos serviços de limpeza em um só lugar.",
};

const features = [
  {
    icon: Users,
    title: "Clientes organizados",
    description:
      "Mantenha contatos, endereços e observações em uma área fácil de consultar.",
  },
  {
    icon: CalendarDays,
    title: "Agenda de serviços",
    description:
      "Planeje atendimentos, acompanhe status e visualize sua rotina no calendário.",
  },
  {
    icon: MapPinned,
    title: "Localização dos atendimentos",
    description:
      "Marque no mapa o endereço de cada cliente para ajudar a planejar os deslocamentos.",
  },
  {
    icon: Route,
    title: "Rotas por localização",
    description:
      "Monte uma sequência de atendimentos a partir da sua localização atual e visualize o trajeto no mapa.",
  },
];

export default function HomePage() {
  return (
    <main className="landing-page min-h-screen overflow-hidden bg-[#f8faf8] text-slate-900">
      <header id="inicio" className="landing-header sticky top-0 z-20 text-slate-800">
        <div className="landing-header-inner mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link href="/" className="landing-brand" aria-label="HomeSched, início"><BrandLogo className="h-10 w-32 sm:h-11 sm:w-36" priority/></Link>
          <nav aria-label="Navegação principal" className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#recursos" className="landing-nav-link">Recursos</a>
            <a href="#sobre" className="landing-nav-link">Sobre o projeto</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="landing-login-link">Entrar</Link>
            <Link href="/cadastro" className="landing-header-cta">Criar conta <ArrowRight size={16}/></Link>
          </div>
        </div>
      </header>

      <section className="relative isolate">
        <div aria-hidden="true" className="landing-orb pointer-events-none absolute -right-36 -top-20 -z-10 size-[32rem] rounded-full bg-emerald-200/45 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-32">
          <div className="landing-enter">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3.5 py-2 text-sm font-semibold text-emerald-800 shadow-sm">
              <span className="size-2 rounded-full bg-emerald-500" /> Gestão de serviços de limpeza
            </span>
            <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Sua rotina de limpeza, <span className="text-emerald-700">em ordem.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 sm:text-xl">
              O HomeSched ajuda você a cuidar dos clientes, organizar os agendamentos e planejar os serviços em um só lugar.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/cadastro" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3.5 font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-emerald-800">
                Começar agora <ArrowRight size={18} />
              </Link>
              <a href="#recursos" className="inline-flex min-h-13 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/70">
                Conhecer recursos
              </a>
            </div>
            <p className="mt-5 text-sm text-slate-500">Já tem uma conta? <Link href="/login" className="font-semibold text-emerald-800 underline decoration-emerald-300 underline-offset-4 hover:decoration-emerald-700">Acesse aqui</Link>.</p>
          </div>

          <div aria-hidden="true" className="landing-enter landing-enter-delay relative mx-auto w-full max-w-lg">
            <div className="landing-float relative rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-[0_32px_100px_-38px_rgba(4,120,87,0.35)] backdrop-blur-xl sm:p-6">
              <div className="rounded-2xl bg-slate-950 p-5 text-white sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300"><CalendarCheck2 size={20}/></span>
                    <div><div className="h-2.5 w-28 rounded-full bg-white/90"/><div className="mt-2 h-2 w-20 rounded-full bg-white/30"/></div>
                  </div>
                  <span className="size-8 rounded-full border border-white/15 bg-white/10" />
                </div>
                <div className="mt-7 grid grid-cols-7 gap-2">
                  {Array.from({ length: 21 }, (_, index) => <span key={index} className={`aspect-square rounded-lg ${[3, 8, 12, 17].includes(index) ? "bg-emerald-400/80" : "bg-white/[0.08]"}`} />)}
                </div>
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 rounded-xl bg-white/[0.08] p-3"><span className="size-8 rounded-lg bg-emerald-400/25"/><span className="h-2 w-2/3 rounded-full bg-white/55"/><span className="ml-auto size-2 rounded-full bg-emerald-300"/></div>
                  <div className="flex items-center gap-3 rounded-xl bg-white/[0.08] p-3"><span className="size-8 rounded-lg bg-sky-400/25"/><span className="h-2 w-1/2 rounded-full bg-white/40"/><span className="ml-auto size-2 rounded-full bg-sky-300"/></div>
                </div>
              </div>
              <div className="absolute -left-5 top-1/4 flex size-14 items-center justify-center rounded-2xl border border-white bg-white text-emerald-700 shadow-xl sm:-left-7"><Users size={23}/></div>
              <div className="absolute -right-3 bottom-12 flex size-14 items-center justify-center rounded-2xl border border-white bg-white text-emerald-700 shadow-xl sm:-right-6"><MapPinned size={23}/></div>
            </div>
            <div aria-hidden="true" className="absolute -bottom-9 -left-8 -z-10 size-36 rounded-full border-[22px] border-emerald-100/70" />
          </div>
        </div>
      </section>

      <section id="recursos" className="scroll-mt-24 border-y border-slate-200/70 bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Tudo conectado</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Menos tarefas espalhadas. Mais clareza no dia a dia.</h2>
            <p className="mt-4 leading-7 text-slate-600">Ferramentas para acompanhar as etapas principais do atendimento, da organização do cliente ao planejamento do serviço.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {features.map(({ icon: Icon, title, description }, index) => <article key={title} className="landing-card rounded-2xl border border-slate-200 bg-[#fcfdfc] p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-950/5" style={{ animationDelay: `${index * 120}ms` }}>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800"><Icon size={23}/></span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{description}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section id="sobre" className="scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-700">Sobre o HomeSched</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Feito para simplificar a gestão dos serviços.</h2>
          </div>
          <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
            <p className="leading-8 text-slate-600">O HomeSched é um sistema de apoio para profissionais e equipes que prestam serviços de limpeza. Ele reúne cadastro de clientes, agenda de atendimentos, acompanhamento dos serviços, mapa dos pontos selecionados e planejamento de rotas a partir da localização atual.</p>
            <ul className="mt-6 grid gap-3 text-sm font-medium text-slate-700 sm:grid-cols-2">
              <li className="flex items-center gap-2"><Check size={17} className="text-emerald-700"/>Área de trabalho por conta</li>
              <li className="flex items-center gap-2"><Check size={17} className="text-emerald-700"/>Clientes e serviços no mesmo fluxo</li>
              <li className="flex items-center gap-2"><Check size={17} className="text-emerald-700"/>Agenda visual e pesquisável</li>
              <li className="flex items-center gap-2"><Check size={17} className="text-emerald-700"/>Acesso pelo navegador</li>
            </ul>
            <Link href="/cadastro" className="mt-7 inline-flex items-center gap-2 font-bold text-emerald-800 hover:gap-3">Criar minha conta <ArrowRight size={17}/></Link>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-top mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] md:py-16">
          <div>
            <Link href="/" className="landing-brand inline-flex" aria-label="HomeSched, início"><BrandLogo className="h-12 w-56"/></Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-emerald-50/70">Uma forma mais clara de organizar clientes, agenda e serviços de limpeza.</p>
          </div>
          <div><h2 className="landing-footer-heading">Explore</h2><nav className="mt-4 grid gap-3 text-sm text-emerald-50/75"><a href="#recursos" className="landing-footer-link">Recursos</a><a href="#sobre" className="landing-footer-link">Sobre o projeto</a></nav></div>
          <div><h2 className="landing-footer-heading">Acesse</h2><nav className="mt-4 grid gap-3 text-sm text-emerald-50/75"><Link href="/cadastro" className="landing-footer-link">Criar conta</Link><Link href="/login" className="landing-footer-link">Entrar na plataforma</Link></nav></div>
        </div>
        <div className="landing-footer-bottom"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-emerald-50/55 sm:px-8 sm:flex-row sm:items-center sm:justify-between"><span>HomeSched · Gestão de serviços de limpeza</span><a href="#inicio" className="landing-footer-link">Voltar ao início ↑</a></div></div>
      </footer>
    </main>
  );
}
