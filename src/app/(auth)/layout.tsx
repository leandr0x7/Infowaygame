import { InstallAppPrompt } from "@/components/pwa/InstallAppPrompt";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-background">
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
