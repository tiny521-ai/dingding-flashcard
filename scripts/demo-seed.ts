import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface DictEntry {
  word: string;
  phonetics: Array<{ text?: string; audio?: string }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{ definition: string; example?: string }>;
  }>;
}

function cleanIpa(ipa: string | undefined | null): string | null {
  if (!ipa) return null;
  let c = ipa.trim();
  if (c.startsWith("/")) c = c.slice(1);
  if (c.endsWith("/")) c = c.slice(0, -1);
  return c || null;
}

async function translateZH(text: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|zh`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (!res.ok) return null;
    const d = await res.json();
    return d?.responseData?.translatedText ?? null;
  } catch { return null; }
}

async function lookupWord(word: string) {
  try {
    console.log(`  🔍 ${word}...`);
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) { console.log(`    ⚠ 未找到`); return null; }
    const data: DictEntry[] = await res.json();
    if (!data.length) return null;
    const e = data[0];
    const phonetics = e.phonetics ?? [];
    const british = phonetics.find((p) => p.audio?.includes("-uk")) ?? phonetics[0];
    const ipa = cleanIpa(british?.text ?? phonetics.find((p) => p.text)?.text);
    const audio = british?.audio ?? phonetics.find((p) => p.audio)?.audio ?? null;
    const enDef = e.meanings?.[0]?.definitions?.[0]?.definition ?? null;
    const zhDef = enDef ? (await translateZH(enDef)) ?? enDef : null;
    console.log(`    ✅ ipa=${ipa} audio=${audio?.substring(0,40)}... def=${zhDef?.substring(0,30)}`);
    return { ipa, audio, definition: zhDef };
  } catch { console.log(`    ❌ 网络错误`); return null; }
}

async function main() {
  console.log("🎬 重新播种 Demo 数据...\n");

  // 清理
  await prisma.testRecord.deleteMany();
  await prisma.studySession.deleteMany();
  await prisma.checkin.deleteMany();
  await prisma.prize.deleteMany();
  await prisma.word.deleteMany();
  await prisma.wordList.deleteMany();
  await prisma.student.deleteMany();
  await prisma.class.deleteMany();
  await prisma.teacher.deleteMany();

  // 1. 老师
  const teacher = await prisma.teacher.create({
    data: { email: "demo@dingding.study", password: "888888", name: "Demo老师" },
  });
  console.log(`✅ 老师: ${teacher.email} / 888888`);

  // 2. 班级
  const cls = await prisma.class.create({
    data: { teacherId: teacher.id, name: "Demo班", inviteCode: "DEMO01" },
  });
  console.log(`✅ 班级: ${cls.name} / 邀请码: ${cls.inviteCode}`);

  // 3. 学生
  await prisma.student.create({
    data: { name: "小虎", classId: cls.id, avatarEmoji: "🐯" },
  });
  console.log(`✅ 学生: 小虎 🐯`);

  // 4. 单词表
  const wordList = await prisma.wordList.create({
    data: { classId: cls.id, name: "Demo · 入门词汇" },
  });

  // 5. 10个单词 - 从API实时抓取
  const wordsToLookup = [
    "apple", "beautiful", "chocolate", "dinosaur", "elephant",
    "fantastic", "giraffe", "hospital", "important", "jungle",
  ];

  console.log("\n📡 查询词典 + 翻译...");
  for (const word of wordsToLookup) {
    const data = await lookupWord(word);
    await prisma.word.create({
      data: {
        wordListId: wordList.id,
        english: word,
        phoneticIpa: data?.ipa ?? null,
        definition: data?.definition ?? null,
        cefrLevel: null,
        audioUrl: data?.audio ?? null,
      },
    });
    // Small delay between words to avoid rate limits
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log(`\n✅ 单词表: "${wordList.name}" → ${wordsToLookup.length} 个单词`);
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 Demo 就绪！");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("👩‍🏫 老师: demo@dingding.study / 888888");
  console.log("🧒 学生: 任意名字 + DEMO01");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
