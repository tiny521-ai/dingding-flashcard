import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import AppIcon from "@/components/ui/AppIcon";

export default async function TeacherDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/teacher/login");

  const teacherId = session.user.id;

  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
    include: {
      _count: { select: { classes: true } },
    },
  });

  if (!teacher) redirect("/teacher/login");

  async function changePassword(formData: FormData) {
    "use server";
    const nextPassword = formData.get("password") as string;
    if (!nextPassword || nextPassword.length < 6) return;
    try {
      await prisma.teacher.update({
        where: { id: teacherId },
        data: { password: bcrypt.hashSync(nextPassword, 10) },
      });
      revalidatePath("/teacher/dashboard");
    } catch {
      // Password update failed — database error
    }
  }

  return (
    <main className="flex flex-col flex-1 px-6 py-8 max-w-md mx-auto w-full bg-[#f6ffdd] min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-[#365314]">{teacher.name} 老师</h1>
          <p className="text-sm text-gray-400">控制台</p>
        </div>
        <AppIcon name="teacher" size="lg" />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <Link href="/teacher/classes"
          className="card p-4 hover:shadow-md transition-shadow text-center group">
          <AppIcon name="users" size="md" />
          <p className="mt-2 font-semibold text-[#365314] group-hover:text-[#65a30d]">班级管理</p>
          <p className="text-xs text-gray-400 mt-1">{teacher._count.classes} 个班级</p>
        </Link>
        <Link href="/teacher/words/upload"
          className="card p-4 hover:shadow-md transition-shadow text-center group">
          <AppIcon name="book" size="md" />
          <p className="mt-2 font-semibold text-[#365314] group-hover:text-[#65a30d]">上传单词</p>
          <p className="text-xs text-gray-400 mt-1">添加词表</p>
        </Link>
        {session.user.role === "admin" && (
          <Link href="/teacher/accounts"
            className="card p-4 hover:shadow-md transition-shadow text-center group col-span-2">
            <AppIcon name="teacher" size="md" />
            <p className="mt-2 font-semibold text-[#365314] group-hover:text-[#65a30d]">账号管理</p>
            <p className="text-xs text-gray-400 mt-1">管理老师账号</p>
          </Link>
        )}
      </div>

      {/* Change password */}
      <section className="rounded-2xl bg-white/80 p-4 shadow-sm ring-1 ring-[#d9f99d]">
        <h2 className="text-sm font-semibold text-[#365314] mb-3">修改登录密码</h2>
        <form action={changePassword} className="flex gap-2">
          <input
            name="password"
            type="password"
            placeholder="新密码，至少 6 位"
            minLength={6}
            required
            className="flex-1 px-4 py-3 rounded-xl border-2 border-[#84cc16]/30 bg-white text-[#365314] placeholder-gray-300 focus:outline-none focus:border-[#84cc16] transition-colors text-base"
          />
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-[#84cc16] text-white font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            更新
          </button>
        </form>
      </section>
    </main>
  );
}
