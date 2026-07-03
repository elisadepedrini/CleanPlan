"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const [caricamento, setCaricamento] = useState(false);

  async function handleLogout() {
    setCaricamento(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={caricamento}
      className="h-11 rounded-xl border border-ink/15 bg-white/40 px-4 text-sm font-medium text-ink-soft transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-60"
    >
      {caricamento ? "Uscita..." : "Esci"}
    </button>
  );
}
