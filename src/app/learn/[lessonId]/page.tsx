import { AppShell } from "@/components/AppShell";
import { ExercisePlayer } from "@/components/ExercisePlayer";
import { requirePageUser } from "@/lib/server-user";

export default async function LessonByIdPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const user = await requirePageUser();
  const { lessonId } = await params;

  return (
    <AppShell user={user}>
      <ExercisePlayer user={user} initialLessonId={lessonId} initialCount={10} />
    </AppShell>
  );
}
