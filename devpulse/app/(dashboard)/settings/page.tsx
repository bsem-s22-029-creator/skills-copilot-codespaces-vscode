"use client";

import { signIn, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  const [range, setRange] = useState("30");
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("devpulse-range");
    if (saved) setRange(saved);
  }, []);

  const updateRange = (value: string) => {
    setRange(value);
    window.localStorage.setItem("devpulse-range", value);
    toast.success(`Default stats range set to ${value === "365" ? "1yr" : `${value}d`}`);
  };

  const saveVisibility = async (nextValue: boolean) => {
    const response = await fetch("/api/profile/visibility", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: nextValue }),
    });

    if (response.ok) {
      setIsPublic(nextValue);
      toast.success(`Profile is now ${nextValue ? "public" : "private"}`);
    } else {
      toast.error("Unable to update profile visibility");
    }
  };

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader><CardTitle>GitHub Connection</CardTitle></CardHeader>
        <CardContent className="flex gap-2">
          <Button onClick={() => signIn("github")}>Connect GitHub</Button>
          <Button variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>Disconnect / Logout</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Date range</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-2">
            {[
              { label: "7d", value: "7" },
              { label: "30d", value: "30" },
              { label: "90d", value: "90" },
              { label: "1yr", value: "365" },
            ].map((item) => (
              <Button key={item.value} variant={range === item.value ? "default" : "outline"} onClick={() => updateRange(item.value)}>
                {item.label}
              </Button>
            ))}
          </div>
          <p className="mt-2 text-sm text-slate-400">Selected default range: {range === "365" ? "1 year" : `${range} days`}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
        <CardContent><ThemeToggle /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Profile visibility</CardTitle></CardHeader>
        <CardContent className="flex gap-2">
          <Button variant={isPublic ? "default" : "outline"} onClick={() => saveVisibility(true)}>Public</Button>
          <Button variant={!isPublic ? "default" : "outline"} onClick={() => saveVisibility(false)}>Private</Button>
        </CardContent>
      </Card>
    </div>
  );
}
