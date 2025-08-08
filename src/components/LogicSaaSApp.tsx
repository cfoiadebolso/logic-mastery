"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Question = {
  text: string;
  options: string[];
  answer: number;
  difficulty?: number; // 1-5 scale
  topic?: string;
};

type UserProfile = {
  weakTopics: string[];
  strongTopics: string[];
  preferredDifficulty: number;
  learningPattern: 'visual' | 'analytical' | 'practical';
};

const questions: Record<string, Question[]> = {
  básico: [
    {
      text: "Se João é alto e Maria é baixa, qual a negação dessa proposição?",
      options: [
        "João não é alto ou Maria não é baixa",
        "João não é alto e Maria não é baixa",
        "Maria é alta e João é baixo",
        "Nenhuma das anteriores",
      ],
      answer: 0,
    },
    {
      text: "Qual é o resultado de: Verdadeiro E Falso?",
      options: ["Verdadeiro", "Falso", "Indeterminado", "Ambos"],
      answer: 1,
    },
    {
      text: "Se P é verdadeiro, qual o valor de NÃO P?",
      options: ["Verdadeiro", "Falso", "P", "Não se pode determinar"],
      answer: 1,
    },
    {
      text: "Qual conectivo representa a disjunção (OU)?",
      options: ["∧", "∨", "→", "¬"],
      answer: 1,
    },
    {
      text: "Em uma conjunção P ∧ Q, quando o resultado é verdadeiro?",
      options: [
        "Quando P é verdadeiro ou Q é verdadeiro",
        "Quando P e Q são ambos verdadeiros",
        "Quando P é falso e Q é verdadeiro",
        "Nunca"
      ],
      answer: 1,
    },
    {
      text: "Qual é o resultado de: Falso OU Verdadeiro?",
      options: ["Verdadeiro", "Falso", "Indeterminado", "Depende do contexto"],
      answer: 0,
    },
    {
      text: "A proposição 'Hoje é segunda-feira' é:",
      options: [
        "Sempre verdadeira",
        "Sempre falsa",
        "Pode ser verdadeira ou falsa",
        "Não é uma proposição"
      ],
      answer: 2,
    },
  ],
  intermediário: [
    {
      text: "Se P → Q é verdadeiro e P é verdadeiro, então Q é:",
      options: ["Verdadeiro", "Falso", "Indeterminado", "Pode ser qualquer valor"],
      answer: 0,
    },
    {
      text: "Qual é a negação de (P ∧ Q)?",
      options: ["¬P ∧ ¬Q", "¬P ∨ ¬Q", "P ∨ Q", "¬(P ∨ Q)"],
      answer: 1,
    },
    {
      text: "A implicação P → Q é falsa apenas quando:",
      options: [
        "P é falso e Q é verdadeiro",
        "P é verdadeiro e Q é falso",
        "P e Q são ambos falsos",
        "P e Q são ambos verdadeiros"
      ],
      answer: 1,
    },
    {
      text: "Qual das seguintes é uma tautologia?",
      options: [
        "P ∧ ¬P",
        "P ∨ ¬P",
        "P → ¬P",
        "P ∧ Q"
      ],
      answer: 1,
    },
    {
      text: "Se ¬(P ∨ Q), então:",
      options: [
        "¬P ∨ ¬Q",
        "¬P ∧ ¬Q",
        "P ∧ Q",
        "P ∨ Q"
      ],
      answer: 1,
    },
    {
      text: "A bicondicional P ↔ Q é verdadeira quando:",
      options: [
        "P e Q têm valores diferentes",
        "P e Q têm o mesmo valor de verdade",
        "P é verdadeiro",
        "Q é falso"
      ],
      answer: 1,
    },
  ],
  avançado: [
    {
      text: "Em lógica modal, ◊P significa:",
      options: [
        "P é necessariamente verdadeiro",
        "P é possivelmente verdadeiro",
        "P é falso",
        "P é contingente",
      ],
      answer: 1,
    },
    {
      text: "Na lógica de predicados, ∀x P(x) significa:",
      options: [
        "Existe um x tal que P(x)",
        "Para todo x, P(x) é verdadeiro",
        "P(x) é falso para algum x",
        "P(x) é indeterminado"
      ],
      answer: 1,
    },
    {
      text: "Qual é a negação de ∀x P(x)?",
      options: [
        "∀x ¬P(x)",
        "∃x ¬P(x)",
        "¬∃x P(x)",
        "∃x P(x)"
      ],
      answer: 1,
    },
    {
      text: "Em lógica modal, □P significa:",
      options: [
        "P é possivelmente verdadeiro",
        "P é necessariamente verdadeiro",
        "P é contingente",
        "P é impossível"
      ],
      answer: 1,
    },
    {
      text: "O princípio do terceiro excluído afirma que:",
      options: [
        "P ∧ ¬P é sempre verdadeiro",
        "P ∨ ¬P é sempre verdadeiro",
        "P → ¬P é sempre falso",
        "P ↔ ¬P é sempre verdadeiro"
      ],
      answer: 1,
    },
  ],
};

export default function LogicSaaSApp() {
  const [level, setLevel] = useState<string>("básico");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showNextButton, setShowNextButton] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [totalAnswered, setTotalAnswered] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [wrongAttempts, setWrongAttempts] = useState<number>(0);
  
  // IA Features
  const [userProfile, setUserProfile] = useState<UserProfile>({
    weakTopics: [],
    strongTopics: [],
    preferredDifficulty: 2,
    learningPattern: 'analytical'
  });
  const [adaptiveQuestions, setAdaptiveQuestions] = useState<Question[]>([]);
  const [aiRecommendation, setAiRecommendation] = useState<string>("");

  const currentQuestions = adaptiveQuestions.length > 0 ? adaptiveQuestions : questions[level] || [];
  const question = currentQuestions[currentQuestionIndex] || currentQuestions[0];
  const accuracy = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;

  // IA: Gerador de questões com LLM real
  const generateAdaptiveQuestion = async (topic: string, difficulty: number): Promise<Question> => {
    try {
      const prompt = `Crie uma questão de lógica sobre ${topic} com dificuldade ${difficulty}/5.
      Formato JSON: {"text": "pergunta", "options": ["op1", "op2", "op3", "op4"], "answer": 0}
      Tópico: ${topic}. Dificuldade: ${difficulty}. Use símbolos lógicos quando apropriado.`;
      
      const response = await fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, topic, difficulty })
      });
      
      if (response.ok) {
        const data = await response.json();
        return { ...data.question, difficulty, topic };
      }
    } catch (error) {
      console.log('Usando fallback local:', error);
    }
    
    // Fallback para templates locais
    const templates = {
      negação: {
        text: `Se ${['P', 'A', 'João é alto'][Math.floor(Math.random() * 3)]} é ${['verdadeiro', 'falso'][Math.floor(Math.random() * 2)]}, qual a negação?`,
        options: ['Não P', 'P', 'P ∧ Q', 'P ∨ Q'],
        answer: 0
      },
      conjunção: {
        text: `Qual o resultado de: ${['P ∧ Q', 'Verdadeiro E Falso', 'A ∧ B'][Math.floor(Math.random() * 3)]}?`,
        options: ['Verdadeiro', 'Falso', 'Indeterminado', 'Depende'],
        answer: difficulty > 2 ? 1 : 0
      },
      implicação: {
        text: `Se P → Q é verdadeiro e P é ${['verdadeiro', 'falso'][Math.floor(Math.random() * 2)]}, então Q é:`,
        options: ['Verdadeiro', 'Falso', 'Indeterminado', 'Qualquer valor'],
        answer: 0
      }
    };
    
    const template = templates[topic as keyof typeof templates] || templates.negação;
    return { ...template, difficulty, topic };
  };

  // IA: Sistema de adaptação baseado em performance
  const analyzeUserPerformance = () => {
    const recentErrors = wrongAttempts;
    const currentAccuracy = accuracy;
    
    // Ajusta dificuldade baseado na performance
    let newDifficulty = userProfile.preferredDifficulty;
    if (currentAccuracy > 80 && streak > 3) {
      newDifficulty = Math.min(5, newDifficulty + 1);
    } else if (currentAccuracy < 50 || recentErrors > 2) {
      newDifficulty = Math.max(1, newDifficulty - 1);
    }
    
    // Identifica tópicos fracos
    const weakTopics: string[] = [];
    if (question.topic && wrongAttempts > 0) {
      weakTopics.push(question.topic);
    }
    
    setUserProfile(prev => ({
      ...prev,
      preferredDifficulty: newDifficulty,
      weakTopics: [...new Set([...prev.weakTopics, ...weakTopics])]
    }));
    
    return { newDifficulty, weakTopics };
  };

  // IA: Recomendações com LLM
  const generateAIRecommendation = async () => {
    try {
      const context = {
        accuracy,
        streak,
        weakTopics: userProfile.weakTopics,
        totalAnswered,
        level
      };
      
      const response = await fetch('/api/generate-recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context })
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.recommendation;
      }
    } catch (error) {
      console.log('Usando recomendação local:', error);
    }
    
    // Fallback local
    if (accuracy > 85) {
      return "🚀 Excelente! Considere avançar para o próximo nível.";
    } else if (accuracy < 60) {
      return "📚 Foque em revisar os conceitos básicos antes de continuar.";
    } else if (streak > 5) {
      return "🔥 Você está em uma sequência incrível! Continue assim!";
    } else if (userProfile.weakTopics.length > 0) {
      return `💡 Pratique mais: ${userProfile.weakTopics.join(', ')}.`;
    }
    return "✨ Continue praticando para melhorar sua precisão!";
  };

  // IA: Geração automática com LLM
  useEffect(() => {
    const generateContent = async () => {
      if (totalAnswered > 3) {
        const { newDifficulty } = analyzeUserPerformance();
        const topics = ['negação', 'conjunção', 'implicação'];
        const focusTopics = userProfile.weakTopics.length > 0 ? userProfile.weakTopics : topics;
        
        const newQuestions = await Promise.all(
          focusTopics.slice(0, 3).map(topic => 
            generateAdaptiveQuestion(topic, newDifficulty)
          )
        );
        
        setAdaptiveQuestions(newQuestions);
        const recommendation = await generateAIRecommendation();
        setAiRecommendation(recommendation);
      }
    };
    
    generateContent();
  }, [totalAnswered, accuracy, streak, userProfile.weakTopics]);

  // Sistema de badges
  const getBadges = () => {
    const badges = [];
    if (streak >= 3) badges.push("🔥 Em Chamas");
    if (streak >= 5) badges.push("⚡ Imparável");
    if (accuracy >= 80 && totalAnswered >= 5) badges.push("🎯 Precisão");
    if (score >= 10) badges.push("📚 Estudioso");
    if (score >= 20) badges.push("🧠 Mestre da Lógica");
    return badges;
  };

  const badges = getBadges();

  const handleSubmit = async () => {
    if (selected === null) return;
    
    const isCorrect = selected === question.answer;
    setTotalAnswered(prev => prev + 1);
    
    if (isCorrect) {
      setScore(prev => prev + 1);
      setStreak(prev => prev + 1);
      setWrongAttempts(0);
      setShowHint(false);
      setFeedback(`✅ Correto! ${getPositiveFeedback()}`);
    } else {
      setStreak(0);
      setWrongAttempts(prev => prev + 1);
      const educationalFeedback = await getEducationalFeedback(question, selected);
      setFeedback(`❌ Incorreto. ${educationalFeedback}`);
    }
    
    setShowNextButton(true);
  };

  const getPositiveFeedback = () => {
    const messages = [
      "Excelente raciocínio lógico!",
      "Você está dominando os conceitos!",
      "Perfeito! Continue assim!",
      "Ótima aplicação da teoria!"
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const getEducationalFeedback = async (q: Question, selectedIndex: number | null) => {
    try {
      const prompt = `Explique por que a resposta está incorreta para esta questão de lógica:
      
      Questão: ${q.text}
      Opções: ${q.options.join(', ')}
      Resposta correta: ${q.options[q.answer]}
      Resposta escolhida: ${selectedIndex !== null ? q.options[selectedIndex] : 'nenhuma'}
      Tópico: ${q.topic || 'lógica'}
      Padrão de aprendizado: ${userProfile.learningPattern}
      
      Forneça uma explicação educativa em português brasileiro (máximo 150 caracteres).`;
      
      const response = await fetch('/api/generate-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, question: q, selectedIndex, learningPattern: userProfile.learningPattern })
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.feedback;
      }
    } catch (error) {
      console.log('Usando feedback local:', error);
    }
    
    // Fallback local
    const baseExplanations = {
      negação: "Lembre-se: a negação de 'P e Q' é 'não P ou não Q' (Lei de De Morgan).",
      conjunção: "Em conjunção (E), ambos devem ser verdadeiros. Se um é falso, o resultado é falso.",
      implicação: "Em implicação P → Q: só é falsa quando P é verdadeiro e Q é falso.",
      default: "Revise o conceito e tente novamente. A prática leva à perfeição!"
    };
    
    let explanation = baseExplanations.default;
    
    if (q.text.includes("negação") || q.topic === 'negação') {
      explanation = baseExplanations.negação;
      if (userProfile.learningPattern === 'visual') {
        explanation += " 💭 Visualize: se uma porta está aberta E a luz está acesa, a negação seria: porta fechada OU luz apagada.";
      }
    } else if (q.text.includes("E ") || q.text.includes("∧") || q.topic === 'conjunção') {
      explanation = baseExplanations.conjunção;
      if (userProfile.learningPattern === 'practical') {
        explanation += " 🔧 Exemplo prático: para ligar um computador, precisa ter energia E estar conectado.";
      }
    } else if (q.text.includes("→") || q.topic === 'implicação') {
      explanation = baseExplanations.implicação;
      if (userProfile.learningPattern === 'analytical') {
        explanation += " 📊 Tabela verdade: V→V=V, V→F=F, F→V=V, F→F=V.";
      }
    }
    
    return explanation;
  };

  const handleNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < currentQuestions.length) {
      setCurrentQuestionIndex(nextIndex);
    } else {
      setCurrentQuestionIndex(0); // Volta para a primeira pergunta
    }
    setSelected(null);
    setFeedback(null);
    setShowNextButton(false);
    setShowHint(false);
    setWrongAttempts(0);
  };

  const handleLevelChange = (newLevel: string) => {
    setLevel(newLevel);
    setCurrentQuestionIndex(0);
    setSelected(null);
    setFeedback(null);
    setShowNextButton(false);
    setShowHint(false);
    setWrongAttempts(0);
  };

  const getHint = (q: Question) => {
    if (q.text.includes("negação")) {
      return "💡 Dica: Use as Leis de De Morgan. A negação de 'A e B' é 'não A ou não B'.";
    }
    if (q.text.includes("Verdadeiro E Falso")) {
      return "💡 Dica: Na conjunção (E), o resultado só é verdadeiro se AMBOS forem verdadeiros.";
    }
    if (q.text.includes("NÃO P")) {
      return "💡 Dica: A negação simplesmente inverte o valor de verdade.";
    }
    if (q.text.includes("→")) {
      return "💡 Dica: A implicação só é falsa quando o antecedente é verdadeiro e o consequente é falso.";
    }
    if (q.text.includes("tautologia")) {
      return "💡 Dica: Uma tautologia é sempre verdadeira, independente dos valores das variáveis.";
    }
    return "💡 Dica: Releia a questão com atenção e pense nos conceitos fundamentais.";
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Logic Mastery <span className="text-sm text-blue-600">🤖 IA</span></h1>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            <span className="font-semibold">Pontuação:</span> {score}/{totalAnswered}
          </div>
          <div className="text-sm text-gray-600">
            <span className="font-semibold">Precisão:</span> {accuracy}%
          </div>
          <div className="text-sm text-gray-600">
            <span className="font-semibold">Sequência:</span> {streak} 🔥
          </div>
          <div className="text-sm text-gray-600">
            <span className="font-semibold">Nível IA:</span> {userProfile.preferredDifficulty}/5
          </div>
        </div>
      </header>

      {/* IA Recommendations */}
      {aiRecommendation && (
        <section className="mb-6">
          <motion.div 
            className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🤖</span>
              <h3 className="font-semibold text-blue-800">Recomendação IA</h3>
            </div>
            <p className="text-blue-700 text-sm">{aiRecommendation}</p>
            {adaptiveQuestions.length > 0 && (
              <p className="text-xs text-blue-600 mt-2">
                ✨ Questões adaptativas ativadas baseadas no seu desempenho
              </p>
            )}
          </motion.div>
        </section>
      )}

      {/* Progress Map */}
      <section className="mb-6">
        <Card className="shadow">
          <CardContent>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Mapa de Módulos</h2>
              {badges.length > 0 && (
                <div className="flex gap-2">
                  <span className="text-sm text-gray-600">Conquistas:</span>
                  {badges.map((badge, idx) => (
                    <span key={idx} className="text-xs bg-yellow-100 px-2 py-1 rounded-full">
                      {badge}
                    </span>
                  ))}
                </div>
              )}
            </div>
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
                  onClick={() => handleLevelChange(lvl.toLowerCase())}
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
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold">Exercício ({level})</h2>
                {adaptiveQuestions.length > 0 && (
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                    🤖 IA Adaptativa
                  </span>
                )}
                {question.difficulty && (
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                    Nível {question.difficulty}/5
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-600">
                {currentQuestionIndex + 1} de {currentQuestions.length}
              </span>
            </div>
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
            <div className="flex gap-2">
              <Button onClick={handleSubmit} disabled={selected === null || showNextButton}>
                Enviar Resposta
              </Button>
              {!showNextButton && wrongAttempts >= 1 && (
                <Button 
                  onClick={() => setShowHint(true)} 
                  variant="outline"
                  disabled={showHint}
                >
                  {showHint ? "Dica Mostrada" : "Preciso de Ajuda"}
                </Button>
              )}
              {showNextButton && (
                <Button onClick={handleNextQuestion} variant="outline">
                  Próximo Exercício
                </Button>
              )}
            </div>
            {showHint && (
              <motion.div 
                className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <p className="text-blue-800 text-sm">{getHint(question)}</p>
              </motion.div>
            )}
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


