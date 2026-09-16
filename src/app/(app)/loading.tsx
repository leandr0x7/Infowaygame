export default function AppLoading() {
  return (
    <div
      className="mx-auto flex min-h-[45vh] w-full max-w-lg items-center justify-center"
      role="status"
      aria-label="Carregando"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent/25 border-t-accent" />
    </div>
  );
}
