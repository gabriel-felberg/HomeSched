import { CalendarDays } from "lucide-react";
import { Shell } from "@/components/shell";
import { ScheduleCalendar } from "@/components/calendar";

export default function AgendaPage() {
  return <Shell>
    <header className="workspace-page-heading">
      <span className="workspace-page-icon"><CalendarDays size={21}/></span>
      <div><p className="workspace-overline">PLANEJAMENTO</p><h1>Agenda</h1><p>Agende, filtre e acompanhe os serviços de limpeza.</p></div>
    </header>
    <ScheduleCalendar/>
  </Shell>;
}
