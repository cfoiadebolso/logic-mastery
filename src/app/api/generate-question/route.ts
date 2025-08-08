import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { prompt, topic, difficulty } = await request.json();
    
    // Configuração da API OpenAI
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Você é um especialista em lógica matemática. Crie questões educativas precisas em português brasileiro. Responda APENAS com JSON válido no formato solicitado.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      })
    });

    if (!openaiResponse.ok) {
      throw new Error('Falha na API OpenAI');
    }

    const data = await openaiResponse.json();
    const content = data.choices[0].message.content;
    
    // Parse da resposta JSON
    const question = JSON.parse(content);
    
    // Validação básica
    if (!question.text || !question.options || !Array.isArray(question.options) || question.options.length !== 4) {
      throw new Error('Formato de questão inválido');
    }

    return NextResponse.json({ 
      question: {
        ...question,
        difficulty,
        topic
      }
    });
    
  } catch (error) {
    console.error('Erro na geração de questão:', error);
    return NextResponse.json(
      { error: 'Falha ao gerar questão' },
      { status: 500 }
    );
  }
}