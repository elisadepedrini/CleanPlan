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
        <div className="flex items-center gap-4">
          <Link href="/" className="text-base font-semibold text-ink">
            Clean Plan
          </Link>
          <Link href="/appartamenti" className="text-sm font-medium text-ink-soft hover:text-ink">
            Appartamenti
          </Link>
          <Link href="/soggiorni" className="text-sm font-medium text-ink-soft hover:text-ink">
            Soggiorni
          </Link>
        </div>
        <LogoutButton />
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
