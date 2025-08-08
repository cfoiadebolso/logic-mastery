import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { context } = await request.json();
    const { accuracy, streak, weakTopics, totalAnswered, level } = context;
    
    const prompt = `Analise o desempenho do estudante e forneça uma recomendação personalizada:
    
    Dados do estudante:
    - Precisão: ${accuracy}%
    - Sequência atual: ${streak}
    - Questões respondidas: ${totalAnswered}
    - Nível atual: ${level}
    - Tópicos fracos: ${weakTopics.join(', ') || 'nenhum'}
    
    Forneça uma recomendação motivacional e educativa em português brasileiro (máximo 100 caracteres). Use emojis apropriados.`;
    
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
            content: 'Você é um tutor de lógica matemática especializado em motivar estudantes. Seja conciso, motivacional e educativo. Use emojis apropriados.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 100,
        temperature: 0.8
      })
    });

    if (!openaiResponse.ok) {
      throw new Error('Falha na API OpenAI');
    }

    const data = await openaiResponse.json();
    const recommendation = data.choices[0].message.content.trim();

    return NextResponse.json({ recommendation });
    
  } catch (error) {
    console.error('Erro na geração de recomendação:', error);
    return NextResponse.json(
      { error: 'Falha ao gerar recomendação' },
      { status: 500 }
    );
  }
}