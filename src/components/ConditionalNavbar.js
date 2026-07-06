// src/components/ConditionalNavbar.js

"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

/* ─── Show Navbar everywhere EXCEPT /chat ──────────────────────────────────── */
export default function ConditionalNavbar() {
  const pathname = usePathname();

  // Hide navbar on chat page (sidebar replaces it there)
  if (pathname === "/chat") return null;

  return (
    <>
      <Navbar />
      {/* Spacer so content isn't hidden behind fixed navbar */}
      <div className="h-16" />
    </>
  );
}
