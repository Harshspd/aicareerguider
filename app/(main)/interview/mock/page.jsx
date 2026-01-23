"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Quiz from "../_components/quiz";
import { generateQuiz } from "@/actions/interview";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function MockInterviewPage() {
  const [role, setRole] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 FETCH QUESTIONS WHEN ROLE CHANGES
  useEffect(() => {
    if (!role) return;

    async function fetchQuiz() {
      setLoading(true);
      try {
        const data = await generateQuiz({ role });
        setQuestions(data);
      } catch (err) {
        console.error("Failed to load quiz", err);
        setQuestions([]);
      } finally {
        setLoading(false);
      }
    }

    fetchQuiz();
  }, [role]);

  return (
    <div className="container mx-auto space-y-4 py-6">
      <div className="flex flex-col space-y-2 mx-2">
        <Link href="/interview">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Interview Preparation
          </Button>
        </Link>

        <div>
          <h1 className="text-6xl font-bold gradient-title">Mock Interview</h1>
          <p className="text-muted-foreground">
            Test your knowledge with industry-specific questions
          </p>
        </div>
      </div>

      {/* ROLE SELECTOR */}
      {!role && (
        <div className="max-w-md mx-2 space-y-4">
          <Select onValueChange={setRole}>
            <SelectTrigger>
              <SelectValue placeholder="Select Interview Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mern">MERN Stack Developer</SelectItem>
              <SelectItem value="frontend">Frontend Developer</SelectItem>
              <SelectItem value="backend">Backend Developer</SelectItem>
              <SelectItem value="java">Java Developer</SelectItem>
              <SelectItem value="fullstack">Full Stack Developer</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <p className="text-center text-lg font-medium">Loading questions...</p>
      )}

      {/* QUIZ */}
      {!loading && questions.length > 0 && (
        <Quiz questions={questions} />
      )}
    </div>
  );
}
