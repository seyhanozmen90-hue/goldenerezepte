"use client";
import { useEffect } from "react";

export default function ViewTracker({ slug, api = "views" }: { slug: string; api?: "views" | "blog-views" }) {
  useEffect(() => {
    fetch(`/api/${api}/${slug}`, { method: "POST" });
  }, [slug, api]);
  return null;
}
