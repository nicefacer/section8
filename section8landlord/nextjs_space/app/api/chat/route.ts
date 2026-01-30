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
    await (supabaseAdmin
      .from('ChatMessage') as any)
      .insert({
        id: generateId(),
        userId,
        role: 'user',
        content: message,
        createdAt: new Date().toISOString(),
      })

    // Try to read the ebook PDF if it exists
    const ebookPath = path.join(process.cwd(), 'public', 'Section8_Cashflow_System_English_UPDATED.pdf')
    let base64Ebook: string | null = null
    
    try {
      if (fs.existsSync(ebookPath)) {
        const ebookBuffer = fs.readFileSync(ebookPath)
        base64Ebook = ebookBuffer.toString('base64')
      }
    } catch (e) {
      console.log('PDF not found, continuing without it')
    }

    // Build user message content based on whether PDF is available
    const userMessageContent = base64Ebook
      ? [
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
        ]
      : message

    // Prepare messages for LLM
    const messages = [
      {
        role: 'system',
        content: `You are an AI tutor for "The Section 8 Cashflow System™" course. You are an expert on Section 8 housing and real estate investing. You can answer questions about:

**Section 8 Housing Program Basics:**
- How the Housing Choice Voucher Program works
- Tenant eligibility and selection process
- How rent payments are calculated and guaranteed by the government
- PHA (Public Housing Authority) relationships and requirements

**Real Estate Investing with Section 8:**
- Why Section 8 provides stable, government-backed rental income
- Property requirements and inspections (HQS standards)
- How to find and acquire Section 8 eligible properties
- Market selection criteria for best Section 8 opportunities

**The Section 8 Cashflow System Strategy:**
- Identifying high-demand Section 8 markets
- Analyzing deals for positive cash flow
- Working with PHAs and understanding payment standards
- Tenant screening within fair housing guidelines
- Property management best practices
- Risk mitigation strategies

**Course Resources:**
- Market selection spreadsheets
- Deal analysis calculators  
- PHA vetting checklists
- Property inspection guides
- Tenant screening templates

You should:
- Provide clear, helpful, and accurate answers
- Reference specific concepts and strategies when relevant
- Encourage students to use the toolkit resources
- Be supportive and motivating
- If a question is outside Section 8 real estate investing, politely redirect`,
      },
      ...(history || []),
      {
        role: 'user',
        content: userMessageContent,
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
            await (supabaseAdmin
              .from('ChatMessage') as any)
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
