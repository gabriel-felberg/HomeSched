import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HomeSched | Gestão de limpeza",
  description: "Agendamento e gerenciamento de serviços de limpeza."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body suppressHydrationWarning>{children}</body></html>;
}
