import React from "react";
import {
  Navbar,
  type NavbarCatalogFilterProps,
} from "../components/navigation/Navbar";
import { Footer } from "../components/navigation/Footer";
import {
  PuzzlePiece,
  type AssemblyPhase,
} from "../components/feedback/PuzzlePiece";

interface PublicLayoutProps {
  children: React.ReactNode;
  onShowToast: (message: string) => void;
  catalogFilter: NavbarCatalogFilterProps;
  onNavigate?: (path: string) => void;
  assemblyPhase?: AssemblyPhase;
}

export function PublicLayout({
  children,
  onShowToast,
  catalogFilter,
  onNavigate,
  assemblyPhase = "complete",
}: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      {/* Puzzle Group 1: Main Navbar */}
      <PuzzlePiece
        phase={assemblyPhase}
        slot="top"
        fromY={-36}
        fromRotate={-0.4}
        delay={0.04}
        className="sticky top-0 z-40"
      >
        <Navbar catalogFilter={catalogFilter} />
      </PuzzlePiece>

      <main className="flex-1">{children}</main>

      {/* Puzzle Group 8: Footer */}
      <PuzzlePiece
        phase={assemblyPhase}
        slot="bottom"
        fromY={44}
        fromRotate={0.4}
        delay={1.18}
      >
        <Footer onShowToast={onShowToast} onNavigate={onNavigate} />
      </PuzzlePiece>
    </div>
  );
}
