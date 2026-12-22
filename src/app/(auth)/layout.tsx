import { InstallAppPrompt } from "@/components/pwa/InstallAppPrompt";
import { AuthCursoTopo } from "@/components/auth/AuthCursoTopo";
import { AvisoManutencao } from "@/components/auth/AvisoManutencao";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fundo-curso flex min-h-screen flex-col items-center justify-center bg-background px-4 pt-[max(3rem,calc(env(safe-area-inset-top,0px)+2rem))] pb-[max(3rem,calc(env(safe-area-inset-bottom,0px)+2rem))]">
      <InstallAppPrompt />
      <div className="w-full max-w-md">
        <AvisoManutencao />
        <AuthCursoTopo />
        {children}
      </div>
    </div>
  );
}
