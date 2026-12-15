import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Shell } from "@/components/shell";
import { getOrCreateAppUser } from "@/lib/users";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPinned,
  Plus,
  Users,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await getOrCreateAppUser();
  if (!user) redirect("/login?account=1");

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [metricsRows, upcoming] = await Promise.all([
    prisma.$queryRaw<Array<{ clients: bigint; schedules: bigint; pending: bigint; completed: bigint; thisMonth: bigint }>>`
      SELECT
        (SELECT COUNT(*) FROM "Client" WHERE "ownerId" = ${user.id}) AS clients,
        COUNT(*) AS schedules,
        COUNT(*) FILTER (WHERE "status" = 'PENDING') AS pending,
        COUNT(*) FILTER (WHERE "status" = 'COMPLETED') AS completed,
        COUNT(*) FILTER (WHERE "startAt" >= ${monthStart} AND "startAt" < ${monthEnd}) AS "thisMonth"
      FROM "Sched"
      WHERE "ownerId" = ${user.id}
    `,
    prisma.sched.findMany({
      where: { ownerId: user.id, startAt: { gte: now }, status: { not: "CANCELLED" } },
      select: { id: true, title: true, startAt: true, client: { select: { name: true } } },
      orderBy: { startAt: "asc" },
      take: 5,
    }),
  ]);
  const zeroCount = BigInt(0);
  const metrics = metricsRows[0] ?? { clients: zeroCount, schedules: zeroCount, pending: zeroCount, completed: zeroCount, thisMonth: zeroCount };
  const clients = Number(metrics.clients);
  const schedules = Number(metrics.schedules);
  const pending = Number(metrics.pending);
  const completed = Number(metrics.completed);
  const thisMonth = Number(metrics.thisMonth);

  const stats = [
    { label: "Clientes", value: clients, note: "Na sua carteira", icon: Users, color: "blue" },
    { label: "Agendamentos", value: schedules, note: "Registrados", icon: CalendarDays, color: "teal" },
    { label: "Pendentes", value: pending, note: "Aguardando atendimento", icon: Clock3, color: "amber" },
    { label: "Concluídos", value: completed, note: "Serviços finalizados", icon: CheckCircle2, color: "violet" },
  ];

  const formattedToday = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(now);

  return <Shell>
    <div className="dashboard-content">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <span className="dashboard-overline"><span/> PAINEL DE CONTROLE</span>
          <h1>Olá! Vamos organizar o seu dia?</h1>
          <p>Acompanhe seus clientes e serviços em um só lugar.</p>
          <div className="dashboard-hero-actions">
            <Link href="/painel/agenda" className="dashboard-primary-action"><Plus size={17}/> Novo agendamento</Link>
            <Link href="/painel/clientes" className="dashboard-secondary-action">Ver clientes <ArrowRight size={16}/></Link>
          </div>
        </div>
        <div className="dashboard-hero-art" aria-hidden="true">
          <div className="dashboard-hero-ring dashboard-ring-one"/><div className="dashboard-hero-ring dashboard-ring-two"/>
          <div className="dashboard-art-card"><CalendarDays size={44}/><span/><span/></div>
          <div className="dashboard-art-pin"><MapPinned size={25}/></div>
          <div className="dashboard-art-check"><CheckCircle2 size={22}/></div>
        </div>
        <p className="dashboard-today">{formattedToday}</p>
      </section>

      <section aria-label="Indicadores" className="dashboard-stat-grid">
        {stats.map(({ label, value, note, icon: Icon, color }, index) => <article key={label} className={`dashboard-stat-card stat-${color}`} style={{ animationDelay: `${index * 70}ms` }}>
          <div className="dashboard-stat-top"><span className="dashboard-stat-icon"><Icon size={20}/></span><span className="dashboard-stat-dot"/></div>
          <p className="dashboard-stat-value">{value}</p>
          <div className="dashboard-stat-bottom"><div><h2>{label}</h2><p>{note}</p></div></div>
        </article>)}
      </section>

      <section className="dashboard-lower-grid">
        <article className="dashboard-month-card">
          <div className="dashboard-month-icon"><CalendarDays size={21}/></div>
          <div><p className="dashboard-card-eyebrow">RITMO DO MÊS</p><h2>{thisMonth}</h2><p>agendamento(s) neste mês</p></div>
          <div className="dashboard-month-decoration" aria-hidden="true"><span/><span/><span/><span/><span/><span/><span/></div>
        </article>

        <section className="dashboard-upcoming-card">
          <div className="dashboard-section-heading">
            <div><p className="dashboard-card-eyebrow">O QUE VEM A SEGUIR</p><h2>Próximos serviços</h2></div>
            <Link href="/painel/agenda" className="dashboard-view-all">Ver agenda <ArrowRight size={16}/></Link>
          </div>
          {upcoming.length ? <ul className="dashboard-upcoming-list">
            {upcoming.map((item) => <li key={item.id} className="dashboard-upcoming-item">
              <time className="dashboard-date-badge" dateTime={item.startAt.toISOString()}>
                <span>{new Intl.DateTimeFormat("pt-BR", { day: "2-digit" }).format(item.startAt)}</span>
                <small>{new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(item.startAt).replace(".", "")}</small>
              </time>
              <div className="dashboard-upcoming-info"><h3>{item.title}</h3><p>{item.client.name}</p></div>
              <span className="dashboard-time">{new Intl.DateTimeFormat("pt-BR", { timeStyle: "short" }).format(item.startAt)}</span>
            </li>)}
          </ul> : <div className="dashboard-empty-state"><span><CalendarDays size={20}/></span><p>Nenhum serviço futuro agendado.</p><Link href="/painel/agenda">Criar agendamento <ArrowRight size={15}/></Link></div>}
        </section>
      </section>
    </div>
  </Shell>;
}
