import Link from "next/link";
import { CalendarDays, Check, Sparkles, WandSparkles } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

function AuthIllustration() {
  return <div className="auth-visual" role="img" aria-label="Ilustração de uma casa, calendário e itens de limpeza">
    <div className="auth-visual-orbit auth-orbit-one" />
    <div className="auth-visual-orbit auth-orbit-two" />
    <svg className="auth-house" viewBox="0 0 520 380" fill="none" aria-hidden="true">
      <path d="m88 184 168-130 174 130v143a22 22 0 0 1-22 22H110a22 22 0 0 1-22-22V184Z" fill="url(#houseFill)" stroke="#D5F5E8" strokeWidth="8" strokeLinejoin="round"/>
      <path d="m55 187 201-155 206 155" stroke="#fff" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M209 349V222a48 48 0 0 1 96 0v127" fill="#D8F5E9" stroke="#A3E5C9" strokeWidth="8"/>
      <rect x="120" y="216" width="67" height="67" rx="16" fill="#E2F6EE" stroke="#A3E5C9" strokeWidth="7"/>
      <path d="M153.5 216v67M120 249.5h67" stroke="#85D8B6" strokeWidth="7"/>
      <rect x="327" y="210" width="120" height="143" rx="22" fill="white" stroke="#D9E8E1" strokeWidth="6"/>
      <path d="M327 246h120" stroke="#E4ECE8" strokeWidth="6"/>
      <path d="M356 199v22m63-22v22" stroke="white" strokeWidth="10" strokeLinecap="round"/>
      <path d="m354 276 13 13 27-29" stroke="#0F9B70" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="m354 319 13 13 27-29" stroke="#0F9B70" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M87 350h348" stroke="#B8E7D3" strokeWidth="8" strokeLinecap="round"/>
      <defs><linearGradient id="houseFill" x1="260" y1="54" x2="260" y2="349" gradientUnits="userSpaceOnUse"><stop stopColor="#F2FFF9"/><stop offset="1" stopColor="#C6F0DE"/></linearGradient></defs>
    </svg>
    <div className="auth-float-card auth-card-calendar"><span><CalendarDays size={18}/></span><div><i/><i/></div><Check className="text-emerald-700" size={19}/></div>
    <div className="auth-float-card auth-card-sparkle"><WandSparkles size={19}/><span>Rotina em ordem</span></div>
  </div>;
}

export function AuthPageLayout({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: React.ReactNode }) {
  return <main className="auth-layout">
    <section className="auth-showcase">
      <Link href="/" className="auth-brand" aria-label="Voltar à página inicial"><BrandLogo className="h-12 w-40" priority/></Link>
      <div className="auth-showcase-copy">
        <span className="auth-kicker"><Sparkles size={15}/> Organização que acompanha seu trabalho</span>
        <h2>Mais leveza para cuidar de cada serviço.</h2>
        <p>Clientes, agenda e localização em uma experiência feita para simplificar sua rotina.</p>
      </div>
      <AuthIllustration />
      <p className="auth-showcase-caption">Um espaço só seu para manter tudo em movimento.</p>
    </section>

    <section className="auth-form-area">
      <div className="auth-mobile-brand"><Link href="/" aria-label="Voltar à página inicial"><BrandLogo className="h-10 w-32" priority/></Link></div>
      <div className="auth-form-card">
        <p className="auth-form-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="auth-form-description">{description}</p>
        {children}
        <p className="auth-security-note"><Check size={15}/> Seus clientes e agendamentos ficam vinculados à sua conta.</p>
      </div>
      <Link href="/" className="auth-back-link">← Voltar para o início</Link>
    </section>
  </main>;
}
