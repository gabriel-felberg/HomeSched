import { Users } from "lucide-react";
import { Shell } from "@/components/shell";
import { ClientsManager } from "@/components/clients-manager";

export default function ClientsPage() {
  return <Shell>
    <header className="workspace-page-heading">
      <span className="workspace-page-icon"><Users size={21}/></span>
      <div><p className="workspace-overline">RELACIONAMENTO</p><h1>Clientes</h1><p>Cadastre contatos, endereços e locais de atendimento.</p></div>
    </header>
    <ClientsManager/>
  </Shell>;
}
