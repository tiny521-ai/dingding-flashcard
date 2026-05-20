"use client";
import { useEffect } from "react";
import { registerSW } from "@/lib/sw";

export default function SWRegistration() {
  useEffect(() => {
    registerSW();
  }, []);
  return null;
}
