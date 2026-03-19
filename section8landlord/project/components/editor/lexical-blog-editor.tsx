'use client'

import { useEffect, useRef } from 'react'
import { LexicalComposer } from '@lexical/react/LexicalComposer'
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin'
import { ListPlugin } from '@lexical/react/LexicalListPlugin'
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary'
import { $generateHtmlFromNodes, $generateNodesFromDOM } from '@lexical/html'
import { $getRoot, $getSelection, $isRangeSelection, FORMAT_TEXT_COMMAND, REDO_COMMAND, UNDO_COMMAND } from 'lexical'
import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND, ListItemNode, ListNode } from '@lexical/list'
import { AutoLinkNode, LinkNode, TOGGLE_LINK_COMMAND } from '@lexical/link'
import { $createHeadingNode, $createQuoteNode, HeadingNode, QuoteNode } from '@lexical/rich-text'
import { $setBlocksType } from '@lexical/selection'
import { $createParagraphNode } from 'lexical'

interface LexicalBlogEditorProps {
  value: string
  onChange: (html: string) => void
}

function Placeholder() {
  return <div className="pointer-events-none absolute left-3 top-3 text-sm text-muted-foreground">Start writing your article...</div>
}

function Toolbar() {
  const [editor] = useLexicalComposerContext()

  return (
    <div className="flex flex-wrap gap-2 border rounded-md p-2 bg-muted/20">
      <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}>Undo</button>
      <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}>Redo</button>
      <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}>Bold</button>
      <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}>Italic</button>
      <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}>Underline</button>
      <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)}>Bullets</button>
      <button type="button" className="rounded border px-2 py-1 text-sm" onClick={() => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)}>Numbered</button>
      <button
        type="button"
        className="rounded border px-2 py-1 text-sm"
        onClick={() => {
          const url = window.prompt('Enter URL')
          if (url) {
            editor.dispatchCommand(TOGGLE_LINK_COMMAND, url)
          }
        }}
      >
        Link
      </button>
      <button
        type="button"
        className="rounded border px-2 py-1 text-sm"
        onClick={() => {
          editor.update(() => {
            const selection = $getSelection()
            if ($isRangeSelection(selection)) {
              $setBlocksType(selection, () => $createHeadingNode('h2'))
            }
          })
        }}
      >
        H2
      </button>
      <button
        type="button"
        className="rounded border px-2 py-1 text-sm"
        onClick={() => {
          editor.update(() => {
            const selection = $getSelection()
            if ($isRangeSelection(selection)) {
              $setBlocksType(selection, () => $createHeadingNode('h3'))
            }
          })
        }}
      >
        H3
      </button>
      <button
        type="button"
        className="rounded border px-2 py-1 text-sm"
        onClick={() => {
          editor.update(() => {
            const selection = $getSelection()
            if ($isRangeSelection(selection)) {
              $setBlocksType(selection, () => $createParagraphNode())
            }
          })
        }}
      >
        Paragraph
      </button>
      <button
        type="button"
        className="rounded border px-2 py-1 text-sm"
        onClick={() => {
          editor.update(() => {
            const selection = $getSelection()
            if ($isRangeSelection(selection)) {
              $setBlocksType(selection, () => $createQuoteNode())
            }
          })
        }}
      >
        Quote
      </button>
    </div>
  )
}

function HtmlSyncPlugin({ value, onChange }: LexicalBlogEditorProps) {
  const [editor] = useLexicalComposerContext()
  const lastHtmlRef = useRef('')

  useEffect(() => {
    const externalHtml = value || ''
    if (externalHtml === lastHtmlRef.current) return

    editor.update(() => {
      const parser = new DOMParser()
      const dom = parser.parseFromString(externalHtml || '<p></p>', 'text/html')
      const nodes = $generateNodesFromDOM(editor, dom)
      const root = $getRoot()
      root.clear()
      if (nodes.length > 0) {
        root.append(...nodes)
      } else {
        root.append($createParagraphNode())
      }
      lastHtmlRef.current = externalHtml
    })
  }, [editor, value])

  return (
    <OnChangePlugin
      onChange={(editorState) => {
        editorState.read(() => {
          const html = $generateHtmlFromNodes(editor)
          lastHtmlRef.current = html
          onChange(html)
        })
      }}
    />
  )
}

export function LexicalBlogEditor({ value, onChange }: LexicalBlogEditorProps) {
  return (
    <LexicalComposer
      initialConfig={{
        namespace: 'BlogEditor',
        nodes: [HeadingNode, QuoteNode, ListNode, ListItemNode, LinkNode, AutoLinkNode],
        onError(error) {
          throw error
        },
        editable: true,
        editorState: null,
      }}
    >
      <div className="space-y-2">
        <Toolbar />
        <div className="relative min-h-[360px] rounded-md border bg-background p-3 [&_p]:text-[16px] [&_p]:leading-[2] [&_li]:text-[16px] [&_li]:leading-[2]">
          <RichTextPlugin
            contentEditable={<ContentEditable className="min-h-[320px] outline-none" />}
            placeholder={<Placeholder />}
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          <ListPlugin />
          <LinkPlugin />
          <HtmlSyncPlugin value={value} onChange={onChange} />
        </div>
      </div>
    </LexicalComposer>
  )
}
