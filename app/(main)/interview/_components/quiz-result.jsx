"use client";

import { Trophy, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function QuizResult({ result, onStartNew }) {
  if (!result) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="flex items-center gap-2 text-3xl gradient-title">
        <Trophy className="h-6 w-6 text-yellow-500" />
        Quiz Results
      </h1>

      <CardContent className="space-y-6">
        <div className="text-center space-y-2">
          <h3 className="text-2xl font-bold">
            {result.quizScore.toFixed(1)}%
          </h3>
          <Progress value={result.quizScore} />
        </div>

        <div className="space-y-4">
          <h3 className="font-medium">Question Review</h3>

          {result.questions.map((q, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <p className="font-medium">{q.question}</p>
                {q.isCorrect ? (
                  <CheckCircle2 className="text-green-500" />
                ) : (
                  <XCircle className="text-red-500" />
                )}
              </div>

              <p className="text-sm">
                Your answer: <b>{q.userAnswer || "Not Answered"}</b>
              </p>

              {!q.isCorrect && (
                <p className="text-sm">
                  Correct answer: <b>{q.correctAnswer}</b>
                </p>
              )}

              <p className="text-sm bg-muted p-2 rounded">
                {q.explanation}
              </p>
            </div>
          ))}
        </div>
      </CardContent>

      {onStartNew && (
        <CardFooter>
          <Button onClick={onStartNew} className="w-full">
            Start New Quiz
          </Button>
        </CardFooter>
      )}
    </div>
  );
}
