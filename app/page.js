"use client";

import { useEffect } from "react";
import { initScrollEngine, disposeScrollEngine } from "@/lib/scrollEngine";
import Hud from "@/components/Hud";
import HeroBackground from "@/components/HeroBackground";
import Journey from "@/components/Journey";
import ClosingSections from "@/components/ClosingSections";
import BookingModal from "@/components/BookingModal";
import PlannerDrawer from "@/components/PlannerDrawer";

export default function Page() {
  // The scroll engine needs #journey-track to already exist in the DOM,
  // so it's started here once the page has mounted rather than inside
  // any single child component.
  useEffect(() => {
    initScrollEngine();
    return () => disposeScrollEngine();
  }, []);

  return (
    <>
      <HeroBackground />
      <div className="grain" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <Hud />
      <main>
        <Journey />
        <ClosingSections />
      </main>
      <BookingModal />
      <PlannerDrawer />
    </>
  );
}
