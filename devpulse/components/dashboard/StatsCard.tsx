"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StatsCard({ title, value, suffix = "" }: { title: string; value: number | string; suffix?: string }) {
  const isNumber = typeof value === "number";
  const [count, setCount] = useState(isNumber ? 0 : value);

  useEffect(() => {
    if (!isNumber) return;
    let current = 0;
    const target = value;
    const step = Math.max(1, Math.floor(target / 24));
    const id = window.setInterval(() => {
      current = Math.min(target, current + step);
      setCount(current);
      if (current >= target) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [isNumber, value]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{count}{suffix}</p>
      </CardContent>
    </Card>
  );
}
