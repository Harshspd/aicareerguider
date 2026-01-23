"use server";

import OpenAI from "openai";
import { db } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/* -------------------- QUIZ GENERATION -------------------- */
export async function generateQuiz({ role }) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `
You are an expert technical interviewer.

Generate EXACTLY 10 role-based MCQs for the role: "${role}"

Return ONLY a JSON array:
[
  {
    "question": "string",
    "options": ["A", "B", "C", "D"],
    "correctOptionIndex": 0,
    "explanation": "string"
  }
]

Rules:
- Exactly 4 options
- correctOptionIndex must be 0–3
- NO markdown, NO extra text
        `,
      },
    ],
    temperature: 0.3,
  });

  const data = JSON.parse(response.choices[0].message.content);

  if (!Array.isArray(data) || data.length !== 10) {
    throw new Error("Invalid quiz format");
  }

  return data;
}

/* -------------------- SAVE RESULT -------------------- */
export async function saveQuizResult(formData) {
  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Unauthorized");

  // ✅ Ensure Prisma user exists
  let prismaUser = await db.user.findUnique({
    where: { clerkUserId: clerkUser.id },
  });

  if (!prismaUser) {
    prismaUser = await db.user.create({
      data: {
        clerkUserId: clerkUser.id,
        email: clerkUser.emailAddresses[0].emailAddress,
        name: clerkUser.fullName,
        imageUrl: clerkUser.imageUrl,
        skills: [],
      },
    });
  }

  const quiz = JSON.parse(formData.get("quiz"));
  const answers = JSON.parse(formData.get("answers"));
  const score = Number(formData.get("score"));

  const questions = quiz.map((q, i) => ({
    question: q.question,
    correctAnswer: q.options[q.correctOptionIndex],
    userAnswer:
      answers[i] !== null && answers[i] !== undefined
        ? q.options[answers[i]]
        : null,
    isCorrect: answers[i] === q.correctOptionIndex,
    explanation: q.explanation,
  }));

  const assessment = await db.assessment.create({
    data: {
      userId: prismaUser.id, // ✅ FIXED
      quizScore: score,
      category: "Technical",
      questions,
      improvementTip:
        score < 60
          ? "Focus on fundamentals and practice role-specific concepts."
          : "Excellent performance! Try advanced mock interviews.",
    },
  });

  revalidatePath("/interview");
  return assessment;
}

/* -------------------- FETCH HISTORY -------------------- */
export async function getAssessments() {
  const clerkUser = await currentUser();
  if (!clerkUser) return [];

  const prismaUser = await db.user.findUnique({
    where: { clerkUserId: clerkUser.id },
  });

  if (!prismaUser) return [];

  return db.assessment.findMany({
    where: { userId: prismaUser.id },
    orderBy: { createdAt: "desc" },
  });
}
