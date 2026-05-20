import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        role: { label: "角色", type: "text" },
        email: { label: "邮箱", type: "email" },
        password: { label: "密码", type: "password" },
        name: { label: "姓名", type: "text" },
        inviteCode: { label: "班级码", type: "text" },
        avatarEmoji: { label: "头像", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials) return null;

        // ── Teacher login: email + password ──
        if (credentials.role === "teacher") {
          const email = credentials.email as string;
          const password = credentials.password as string;
          if (!email || !password) return null;

          const teacher = await prisma.teacher.findUnique({
            where: { email },
          });
          if (!teacher) return null;

          if (!bcrypt.compareSync(password, teacher.password)) return null;

          return {
            id: teacher.id,
            email: teacher.email,
            name: teacher.name,
            role: teacher.role as "teacher" | "admin",
          };
        }

        // ── Student join: name + inviteCode ──
        if (credentials.role === "student") {
          const name = credentials.name as string;
          const inviteCode = (credentials.inviteCode as string)?.toUpperCase();
          const avatarEmoji = (credentials.avatarEmoji as string) || "face-1";
          if (!name || !inviteCode) return null;

          const classRecord = await prisma.class.findUnique({
            where: { inviteCode },
            include: { _count: { select: { students: true } } },
          });
          if (!classRecord) return null;

          // Same name = same student (case-insensitive): reuse existing account.
          const existing = await prisma.student.findFirst({
            where: {
              classId: classRecord.id,
              name: { equals: name.trim(), mode: "insensitive" },
            },
          });
          if (existing) {
            return {
              id: existing.id,
              name: existing.name,
              role: "student" as const,
              classId: classRecord.id,
            };
          }

          // Max 7 students per class only for new students.
          if (classRecord._count.students >= 7) {
            throw new Error("CLASS_FULL");
          }

          const student = await prisma.student.create({
            data: {
              name: name.trim(),
              classId: classRecord.id,
              avatarEmoji,
            },
          });

          return {
            id: student.id,
            name: student.name,
            role: "student" as const,
            classId: classRecord.id,
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.classId = user.classId ?? undefined;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id || token.sub) as string;
        session.user.role = (token.role as "teacher" | "student" | "admin") || "student";
        session.user.classId = (token.classId as string | undefined) ?? undefined;
      }
      return session;
    },
  },
  pages: {
    signIn: "/teacher/login",
  },
  session: { strategy: "jwt" },
});
