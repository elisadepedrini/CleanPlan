import LogoutButton from "@/components/LogoutButton";

export default function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-(--glass-border) bg-(--glass-bg) px-4 backdrop-blur-md">
        <span className="text-base font-semibold text-ink">
          Gestionale Pulizie
        </span>
        <LogoutButton />
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
