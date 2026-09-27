import { InstallAppPrompt } from "@/components/pwa/InstallAppPrompt";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 pt-[max(3rem,calc(env(safe-area-inset-top,0px)+2rem))] pb-[max(3rem,calc(env(safe-area-inset-bottom,0px)+2rem))]">
      <InstallAppPrompt />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img
            src="/logo-infoplay.png"
            alt="InfoPlay"
            className="mx-auto mb-3 h-16 w-16 object-contain"
          />
          <h1 className="text-3xl font-black text-accent mb-2">InfoPlay</h1>
          <p className="text-muted text-sm">
            Aprenda informática de forma divertida
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
