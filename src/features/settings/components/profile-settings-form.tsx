"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { GlobeIcon } from "@/components/ui/icons";
import { COMMON_TIMEZONES } from "@/utils/date";
import { CLOCK_REFRESH_INTERVAL_MS } from "../constants";
import type { ProfileSettingsFormProps } from "../types";

function formatClock(timestamp: number, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date(timestamp));
  } catch {
    return "";
  }
}

export function ProfileSettingsForm({ user, onSave }: ProfileSettingsFormProps) {
  const [fullName, setFullName] = useState(user.full_name);
  const [email, setEmail] = useState(user.email);
  const [timezone, setTimezone] = useState(user.timezone);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const syncClock = () => setNowMs(Date.now());
    const immediate = window.setTimeout(syncClock, 0);
    const timer = window.setInterval(syncClock, CLOCK_REFRESH_INTERVAL_MS);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(timer);
    };
  }, []);

  const localClock = nowMs ? formatClock(nowMs, timezone) : "";

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({
      full_name: fullName.trim() || user.full_name,
      email: email.trim() || user.email,
      timezone,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Account &amp; Timezone</CardTitle>
            <CardDescription>
              Your local timezone determines when a learning day resets for streak calculation.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="settings-name">Full name</Label>
              <Input
                id="settings-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="settings-email">Email address</Label>
              <Input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="settings-timezone">Local timezone</Label>
            <Select
              id="settings-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </Select>

            <p className="mt-2 inline-flex min-h-5 items-center gap-1.5 text-xs text-text-secondary">
              <GlobeIcon className="h-3.5 w-3.5 text-accent" />
              <span>Current local time:</span>
              <span className="font-mono font-medium text-text-primary tabular-nums">
                {localClock || "Syncing..."}
              </span>
            </p>
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit" size="md">
              Save Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
