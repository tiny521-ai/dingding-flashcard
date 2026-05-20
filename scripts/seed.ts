import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 播种中...\n");

  // 1. 创建老师
  const teacher = await prisma.teacher.upsert({
    where: { email: "alice@dingding.study" },
    update: {},
    create: {
      email: "alice@dingding.study",
      password: "123456",
      name: "爱丽丝老师",
    },
  });
  console.log(`✅ 老师: ${teacher.name} (${teacher.email}) 密码: 123456`);

  // 2. 创建班级
  const classA = await prisma.class.upsert({
    where: { inviteCode: "ABC123" },
    update: {},
    create: {
      teacherId: teacher.id,
      name: "叮叮书房 1班",
      inviteCode: "ABC123",
    },
  });
  console.log(`✅ 班级: ${classA.name} 邀请码: ${classA.inviteCode}`);

  // 3. 创建一个单词表 + 几个测试单词
  const wordList = await prisma.wordList.create({
    data: {
      classId: classA.id,
      name: "第一周 · 动物",
    },
  });

  const words = [
    { english: "cat", phoneticIpa: "/kæt/", definition: "猫", cefrLevel: "A1" },
    { english: "dog", phoneticIpa: "/dɒɡ/", definition: "狗", cefrLevel: "A1" },
    { english: "rabbit", phoneticIpa: "/ˈræbɪt/", definition: "兔子", cefrLevel: "A1" },
    { english: "elephant", phoneticIpa: "/ˈelɪfənt/", definition: "大象", cefrLevel: "A2" },
    { english: "giraffe", phoneticIpa: "/dʒɪˈræf/", definition: "长颈鹿", cefrLevel: "A2" },
    { english: "beautiful", phoneticIpa: "/ˈbjuːtɪfl/", definition: "美丽的", cefrLevel: "A1" },
    { english: "wonderful", phoneticIpa: "/ˈwʌndəfl/", definition: "精彩的", cefrLevel: "B1" },
    { english: "adventure", phoneticIpa: "/ədˈventʃə/", definition: "冒险", cefrLevel: "B1" },
  ];

  for (const w of words) {
    await prisma.word.create({
      data: { ...w, wordListId: wordList.id },
    });
  }
  console.log(`✅ 单词表: "${wordList.name}" → ${words.length} 个单词`);

  // 4. 创建第二个班级（空的，测试用）
  await prisma.class.upsert({
    where: { inviteCode: "XYZ789" },
    update: {},
    create: {
      teacherId: teacher.id,
      name: "叮叮书房 2班",
      inviteCode: "XYZ789",
    },
  });
  console.log(`✅ 班级: 叮叮书房 2班 邀请码: XYZ789`);

  console.log("\n🎉 播种完成！");
  console.log("─────────────────────");
  console.log("老师登录: alice@dingding.study / 123456");
  console.log("学生加入: 输入名字 + 邀请码 ABC123 或 XYZ789");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
