import { MapLoader } from "@/components/map-loader";
import { Shell } from "@/components/shell";
import { prisma } from "@/lib/prisma";
import { getOrCreateAppUser } from "@/lib/users";
import { redirect } from "next/navigation";
import { MapPinned } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  const user = await getOrCreateAppUser();
  if (!user) redirect("/login?account=1");
  const clients = await prisma.client.findMany({ where: { ownerId: user.id, OR: [{ address: { not: null } }, { latitude: { not: null }, longitude: { not: null } }] }, select: { id: true, name: true, address: true, latitude: true, longitude: true }, orderBy: { name: "asc" } });
  return <Shell>
    <header className="workspace-page-heading">
      <span className="workspace-page-icon"><MapPinned size={21}/></span>
      <div><p className="workspace-overline">ROTAS E LOCAIS</p><h1>Mapa de clientes</h1><p>Veja os pontos de atendimento e planeje seus deslocamentos.</p></div>
    </header>
    <section className="map-page-panel"><MapLoader clients={clients}/></section>
  </Shell>;
}
