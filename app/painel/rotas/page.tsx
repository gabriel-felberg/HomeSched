import { Route } from "lucide-react";
import { MapLoader } from "@/components/map-loader";
import { Shell } from "@/components/shell";
import { prisma } from "@/lib/prisma";
import { getOrCreateAppUser } from "@/lib/users";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function RoutesPage() {
  const user = await getOrCreateAppUser();
  if (!user) redirect("/login?account=1");
  const clients = await prisma.client.findMany({
    where: { ownerId: user.id, OR: [{ address: { not: null } }, { latitude: { not: null }, longitude: { not: null } }] },
    select: { id: true, name: true, address: true, latitude: true, longitude: true },
    orderBy: { name: "asc" }
  });

  return <Shell>
    <header className="workspace-page-heading">
      <span className="workspace-page-icon"><Route size={21}/></span>
      <div><p className="workspace-overline">DESLOCAMENTOS</p><h1>Rotas</h1><p>Planeje a sequência dos atendimentos a partir da sua localização.</p></div>
    </header>
    <section className="map-page-panel"><MapLoader clients={clients} enableRoutePlanner/></section>
  </Shell>;
}
