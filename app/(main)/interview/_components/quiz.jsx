"use client";

import { useState } from "react";
import QuizResult from "./quiz-result";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

export default function Quiz({ questions }) {
  if (!questions || questions.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-lg font-medium">No questions available</p>
      </div>
    );
  }

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const currentQuestion = questions[currentIndex];

  // ✅ STORE OPTION INDEX (NOT TEXT)
  function handleAnswer(optionIndex) {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex,
    }));
  }

  async function handleFinish() {
    setLoading(true);

    const resultQuestions = questions.map((q, index) => {
      const userAnswerIndex = answers[index];

      const isCorrect = userAnswerIndex === q.correctOptionIndex;

      return {
        question: q.question,
        userAnswer:
          userAnswerIndex !== undefined
            ? q.options[userAnswerIndex]
            : null,
        correctAnswer: q.options[q.correctOptionIndex],
        isCorrect,
        explanation: q.explanation,
      };
    });

    const correctCount = resultQuestions.filter(q => q.isCorrect).length;
    const quizScore = (correctCount / questions.length) * 100;

    setResult({
      quizScore,
      questions: resultQuestions,
    });

    setLoading(false);
  }

  function handleStartNew() {
    setCurrentIndex(0);
    setAnswers({});
    setResult(null);
  }

  // ✅ SHOW RESULT
  if (result) {
    return <QuizResult result={result} onStartNew={handleStartNew} />;
  }

  // ✅ QUIZ UI
  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="space-y-4">
        <h2 className="text-xl font-bold">
          Question {currentIndex + 1} of {questions.length}
        </h2>

        <p className="font-medium">{currentQuestion.question}</p>

        <div className="space-y-2">
          {currentQuestion.options.map((opt, idx) => (
            <Button
              key={idx}
              variant={answers[currentIndex] === idx ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => handleAnswer(idx)}
            >
              {opt}
            </Button>
          ))}
        </div>
      </CardContent>

      <CardFooter className="flex justify-between">
        {currentIndex > 0 && (
          <Button
            variant="outline"
            onClick={() => setCurrentIndex(i => i - 1)}
          >
            Previous
          </Button>
        )}

        {currentIndex < questions.length - 1 ? (
          <Button onClick={() => setCurrentIndex(i => i + 1)}>
            Next
          </Button>
        ) : (
          <Button onClick={handleFinish} disabled={loading}>
            {loading ? "Submitting..." : "Finish"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
