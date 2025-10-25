import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { message, apiKey, provider, model } = await request.json()

    if (!message || !apiKey || !provider) {
      return NextResponse.json(
        { error: 'Missing required fields: message, apiKey, provider' },
        { status: 400 }
      )
    }

    // Basic API key validation
    if (apiKey.length < 10) {
      return NextResponse.json(
        { error: 'Invalid API key format. Please check your API key and try again.' },
        { status: 400 }
      )
    }

    let response

    try {
      if (provider === 'openai') {
        response = await callOpenAI(message, apiKey)
      } else if (provider === 'google') {
        response = await callGoogleAI(message, apiKey, model)
      } else if (provider === 'openrouter') {
        response = await callOpenRouter(message, apiKey, model)
      } else {
        return NextResponse.json(
          { error: 'Invalid provider. Must be "openai", "google", or "openrouter"' },
          { status: 400 }
        )
      }
    } catch (apiError: any) {
      console.error('API Error:', apiError.message)
      
      // Handle specific API errors
      if (apiError.message.includes('403') || apiError.message.includes('Country, region, or territory not supported')) {
        return NextResponse.json(
          { error: 'OpenAI API is not available in your region. Please try using Google AI Studio or OpenRouter instead.' },
          { status: 403 }
        )
      }
      
      if (apiError.message.includes('401') || apiError.message.includes('Unauthorized') || apiError.message.includes('Invalid API key')) {
        return NextResponse.json(
          { error: 'Invalid API key. Please check your API key and try again.' },
          { status: 401 }
        )
      }
      
      if (apiError.message.includes('429') || apiError.message.includes('Rate limit')) {
        return NextResponse.json(
          { error: 'API rate limit exceeded. Please wait a moment and try again.' },
          { status: 429 }
        )
      }
      
      if (apiError.message.includes('User location is not supported')) {
        return NextResponse.json(
          { error: 'Google AI Studio is not available in your region. Please try using OpenAI or OpenRouter instead.' },
          { status: 403 }
        )
      }
      
      if (apiError.message.includes('OpenRouter API error') && apiError.message.includes('402')) {
        return NextResponse.json(
          { error: 'Insufficient credits for this model. Please try a free model (marked with 🆓) or add credits to your OpenRouter account.' },
          { status: 402 }
        )
      }
      
      if (apiError.message.includes('OpenRouter API error') && apiError.message.includes('404')) {
        return NextResponse.json(
          { error: 'Model not found on OpenRouter. Please select a different model from the list.' },
          { status: 400 }
        )
      }
      
      if (apiError.message.includes('OpenRouter API error') && apiError.message.includes('401')) {
        return NextResponse.json(
          { error: 'Invalid OpenRouter API key. Please check your API key and try again.' },
          { status: 401 }
        )
      }
      
      if (apiError.message.includes('not found') || apiError.message.includes('is not supported')) {
        return NextResponse.json(
          { error: 'Model not available. Please try selecting a different model.' },
          { status: 400 }
        )
      }
      
      // Generic error
      return NextResponse.json(
        { error: `API Error: ${apiError.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({ response })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}

async function callOpenAI(message: string, apiKey: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: message
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`)
  }

  const data = await response.json()
  return data.choices[0]?.message?.content || 'No response received from OpenAI'
}

async function callGoogleAI(message: string, apiKey: string, model: string = 'gemini-2.5-flash') {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: message
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1000,
        candidateCount: 1,
        responseMimeType: "text/plain",
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH", 
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        }
      ]
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(`Google AI API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`)
  }

  const data = await response.json()
  return data.candidates[0]?.content?.parts[0]?.text || 'No response received from Google AI'
}

async function callOpenRouter(message: string, apiKey: string, model: string = 'meta-llama/llama-3.2-3b-instruct:free') {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'AI Chat Assistant',
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: 'user',
          content: message
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(`OpenRouter API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`)
  }

  const data = await response.json()
  return data.choices[0]?.message?.content || 'No response received from OpenRouter'
}