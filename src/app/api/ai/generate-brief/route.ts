import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { productName, niche, targetAudience } = await request.json();
    if (!productName) {
      return NextResponse.json({ error: 'productName is required' }, { status: 400 });
    }

    const nvidiaKey = process.env.NVIDIA_API_KEY;
    if (!nvidiaKey) {
      return NextResponse.json({
        source: 'demo-fallback',
        briefSummary: `Create an authentic 40-second vertical Reel showcasing ${productName} in a real-life ${niche || 'daily'} setup for ${targetAudience || 'Indian Gen-Z & young professionals'}.`,
        hooks: [
          `Stop scrolling if you struggle with ${niche || 'your daily setup'}—here is how ${productName} fixes it.`,
          `I tested ${productName} for 7 days and honestly didn't expect this result.`,
          `The smartest upgrade for ${targetAudience || 'students and creators'} right now.`
        ],
        deliverables: [
          '1x 40s Instagram Reel (9:16, 1080p 60fps)',
          '1x Clean raw B-roll cut for editor handoff'
        ]
      });
    }

    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${nvidiaKey}`,
      },
      body: JSON.stringify({
        model: 'meta/llama-3.3-70b-instruct',
        messages: [
          {
            role: 'system',
            content:
              'You are a creative strategist for INFLUZWORLD. Return strictly valid JSON with keys: briefSummary (string), hooks (array of 3 strings), deliverables (array of 2 strings).'
          },
          {
            role: 'user',
            content: `Product: ${productName}. Niche: ${niche || 'Lifestyle'}. Target Audience: ${targetAudience || 'Indian consumers'}.`
          }
        ],
        temperature: 0.7,
        max_tokens: 400,
      }),
    });

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '{}';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : '{}');

    return NextResponse.json({ source: 'nvidia-nim', ...parsed });
  } catch {
    return NextResponse.json({ error: 'Failed to generate campaign brief' }, { status: 500 });
  }
}
