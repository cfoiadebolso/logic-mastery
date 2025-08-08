"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Question = {
  text: string;
  options: string[];
  answer: number;
};

export default function LogicSaaSApp() {
  const [level, setLevel] = useState<string>("beginner");
  const [question] = useState<Question>({
    text: "Se João é alto e Maria é baixa, qual a negação dessa proposição?",
    options: [
      "João não é alto ou Maria não é baixa",
      "João não é alto e Maria não é baixa",
      "Maria é alta e João é baixo",
      "Nenhuma das anteriores",
    ],
    answer: 0,
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = () => {
    if (selected === null) return;
    setFeedback(
      selected === question.answer
        ? "✅ Correto!"
        : "❌ Incorreto. Reveja as leis da negação."
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Logic Mastery</h1>
        <Button variant="outline">Meu Progresso</Button>
      </header>

      {/* Progress Map */}
      <section className="mb-6">
        <Card className="shadow">
          <CardContent>
            <h2 className="text-lg font-semibold mb-2">Mapa de Módulos</h2>
            <div className="flex gap-4">
              {["Básico", "Intermediário", "Avançado"].map((lvl) => (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  key={lvl}
                  className={`p-4 rounded-xl cursor-pointer text-center ${
                    level === lvl.toLowerCase()
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-800"
                  }`}
                  onClick={() => setLevel(lvl.toLowerCase())}
                >
                  {lvl}
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Exercise Section */}
      <section>
        <Card className="shadow">
          <CardContent>
            <h2 className="text-lg font-semibold mb-4">Exercício ({level})</h2>
            <p className="mb-4">{question.text}</p>
            <div className="flex flex-col gap-2 mb-4">
              {question.options.map((opt, idx) => (
                <label
                  key={idx}
                  className={`p-3 border rounded-xl cursor-pointer ${
                    selected === idx
                      ? "bg-blue-100 border-blue-400"
                      : "bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={idx}
                    className="mr-2"
                    onChange={() => setSelected(idx)}
                  />
                  {opt}
                </label>
              ))}
            </div>
            <Button onClick={handleSubmit}>Enviar Resposta</Button>
            {feedback && (
              <motion.p className="mt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {feedback}
              </motion.p>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}


