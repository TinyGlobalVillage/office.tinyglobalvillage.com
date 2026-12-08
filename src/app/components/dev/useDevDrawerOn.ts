"use client";

import { useEffect, useState } from "react";

const DRAWER_KEY = "dev-drawer-on";

function readDrawerOn(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(DRAWER_KEY) !== "false";
}

// Whether the DEV drawer is switched on (localStorage), kept live by the
// Settings lightswitch's "dev-drawer-change" event and cross-tab "storage".
export function useDevDrawerOn(): boolean {
  const [drawerOn, setDrawerOn] = useState<boolean>(false);

  useEffect(() => {
    setDrawerOn(readDrawerOn());
    function onChange() { setDrawerOn(readDrawerOn()); }
    window.addEventListener("dev-drawer-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("dev-drawer-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  return drawerOn;
}
