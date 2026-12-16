import type { Metadata } from "next";
import { HabitsFeature } from "@/features/habits";

export const metadata: Metadata = {
  title: "Habit Tracker",
};

export default function HabitsPage() {
  return <HabitsFeature />;
}
