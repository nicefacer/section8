import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { message, history } = body

    // Save user message
    await supabaseAdmin
      .from('ChatMessage')
      .insert({
        id: generateId(),
        userId,
        role: 'user',
        content: message,
        createdAt: new Date().toISOString(),
      })

    // Read the ebook PDF
    const ebookPath = path.join(process.cwd(), 'public', 'Section8_Cashflow_System_English_UPDATED.pdf')
    const ebookBuffer = fs.readFileSync(ebookPath)
    const base64Ebook = ebookBuffer.toString('base64')

    // Prepare messages for LLM
    const messages = [
      {
        role: 'system',
        content: `You are an AI tutor for "The Section 8 Cashflow System™" course. You have access to the complete course material and can answer questions about Section 8 real estate investing, government-backed rental income, property acquisition, risk management, and all other topics covered in the course. 

You should:
- Provide clear, helpful, and accurate answers based on the course content
- Reference specific chapters or concepts when relevant
- Encourage students to review related lessons for more details
- Be supportive and motivating
- If a question is outside the scope of the course, politely redirect to the course topics

The student has access to toolkit files including market selection spreadsheets, deal analysis calculators, PHA vetting checklists, and other resources. You can reference these tools when appropriate.`,
      },
      ...(history || []),
      {
        role: 'user',
        content: [
          {
            type: 'file',
            file: {
              filename: 'Section8_Cashflow_System_English_UPDATED.pdf',
              file_data: `data:application/pdf;base64,${base64Ebook}`,
            },
          },
          {
            type: 'text',
            text: message,
          },
        ],
      },
    ]

    // Call LLM API with streaming
    const response = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.ABACUSAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        messages: messages,
        stream: true,
        max_tokens: 3000,
      }),
    })

    if (!response.ok) {
      throw new Error('LLM API request failed')
    }

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader()
        if (!reader) {
          controller.close()
          return
        }

        const decoder = new TextDecoder()
        const encoder = new TextEncoder()
        let fullResponse = ''

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value)
            fullResponse += chunk
            controller.enqueue(encoder.encode(chunk))
          }

          // Save assistant message after streaming is complete
          // Extract the actual content from the streaming response
          let assistantMessage = ''
          const lines = fullResponse.split('\n')
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') break
              try {
                const parsed = JSON.parse(data)
                assistantMessage += parsed.choices?.[0]?.delta?.content || ''
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }

          if (assistantMessage) {
            await supabaseAdmin
              .from('ChatMessage')
              .insert({
                id: generateId(),
                userId,
                role: 'assistant',
                content: assistantMessage,
                createdAt: new Date().toISOString(),
              })
          }
        } catch (error) {
          console.error('Stream error:', error)
          controller.error(error)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    const { data: messages, error } = await supabaseAdmin
      .from('ChatMessage')
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: true })

    if (error) {
      throw error
    }

    return NextResponse.json({ messages: messages || [] })
  } catch (error) {
    console.error('Error fetching chat history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chat history' },
      { status: 500 }
    )
  }
}
