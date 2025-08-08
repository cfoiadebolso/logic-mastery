import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { prompt, question, selectedIndex, learningPattern } = await request.json();
    
    const systemPrompt = `Você é um tutor especializado em lógica matemática. Forneça feedback educativo personalizado baseado no padrão de aprendizado do estudante:
    
    - Visual: Use analogias visuais e exemplos concretos
    - Analytical: Foque em regras formais e tabelas verdade
    - Practical: Use exemplos do dia a dia e aplicações práticas
    
    Seja conciso, educativo e motivacional. Use emojis apropriados.`;
    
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
            content: systemPrompt
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 150,
        temperature: 0.7
      })
    });

    if (!openaiResponse.ok) {
      throw new Error('Falha na API OpenAI');
    }

    const data = await openaiResponse.json();
    const feedback = data.choices[0].message.content.trim();

    return NextResponse.json({ feedback });
    
  } catch (error) {
    console.error('Erro na geração de feedback:', error);
    return NextResponse.json(
      { error: 'Falha ao gerar feedback' },
      { status: 500 }
    );
  }
}