import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ClassesClient from "@/components/teacher/ClassesClient";

export default async function ClassesPage() {
  const session = await auth();
  if (!session?.user) redirect("/teacher/login");

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.user.id! },
    include: {
      classes: {
        include: { _count: { select: { students: true, wordLists: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!teacher) redirect("/teacher/login");

  return <ClassesClient classes={teacher.classes} />;
}
