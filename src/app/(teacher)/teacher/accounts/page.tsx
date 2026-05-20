import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import AccountsClient from "@/components/teacher/AccountsClient";

export default async function AccountsPage() {
  const session = await auth();
  if (!session?.user) redirect("/teacher/login");
  if (session.user.role !== "admin") redirect("/teacher/dashboard");

  const raw = await prisma.teacher.findMany({
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const accounts = raw.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() }));

  return <AccountsClient accounts={accounts} myId={session.user.id!} />;
}
