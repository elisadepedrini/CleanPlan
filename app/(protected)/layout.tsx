import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

export default function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-(--glass-border) bg-(--glass-bg) px-4 backdrop-blur-md">
        <div className="flex items-center gap-4 overflow-x-auto">
          <Link href="/" className="shrink-0 text-base font-semibold text-ink">
            Clean Plan
          </Link>
          <Link
            href="/appartamenti"
            className="shrink-0 text-sm font-medium text-ink-soft hover:text-ink"
          >
            Appartamenti
          </Link>
          <Link
            href="/soggiorni"
            className="shrink-0 text-sm font-medium text-ink-soft hover:text-ink"
          >
            Soggiorni
          </Link>
          <Link
            href="/statistiche"
            className="shrink-0 text-sm font-medium text-ink-soft hover:text-ink"
          >
            Statistiche
          </Link>
        </div>
        <LogoutButton />
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
