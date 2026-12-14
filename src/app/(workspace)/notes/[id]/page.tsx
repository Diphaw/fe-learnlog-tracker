import { Suspense } from "react";
import type { Metadata } from "next";
import { NoteDetailFeature } from "@/features/notes";

export const metadata: Metadata = {
  title: "Note Reader",
};

async function NoteDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <NoteDetailFeature noteId={id} />;
}

export default function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl animate-pulse space-y-4 rounded-2xl border border-border bg-surface p-8">
          <div className="h-5 w-32 rounded bg-surface-subtle" />
          <div className="h-8 w-3/4 rounded bg-surface-subtle" />
          <div className="h-4 w-full rounded bg-surface-subtle" />
          <div className="h-40 w-full rounded bg-surface-subtle" />
        </div>
      }
    >
      <NoteDetailLoader params={params} />
    </Suspense>
  );
}
