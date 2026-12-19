import { useState, type ReactElement } from "react"
import { useEditorState, type Editor } from "@tiptap/react"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Paperclip,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react"
import { Toggle } from "@/components/ui/toggle"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface EmailEditorToolbarProps {
  editor: Editor
  onAttachClick: () => void
  disabled?: boolean
}

function WithTooltip({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

interface FormatToggleProps {
  label: string
  icon: React.ComponentType<{ className?: string }>
  pressed: boolean
  disabled?: boolean
  onToggle: () => void
}

function FormatToggle({ label, icon: Icon, pressed, disabled, onToggle }: FormatToggleProps) {
  return (
    <WithTooltip label={label}>
      <Toggle
        size="sm"
        aria-label={label}
        pressed={pressed}
        disabled={disabled}
        onPressedChange={onToggle}
        className="h-7 min-w-7 px-1.5"
      >
        <Icon className="size-3.5" />
      </Toggle>
    </WithTooltip>
  )
}

function ToolbarSeparator() {
  return <Separator orientation="vertical" className="mx-1 h-5 self-center" />
}

function normalizeUrl(raw: string) {
  const value = raw.trim()
  if (!value) return ""
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return `mailto:${value}`
  return `https://${value}`
}

function LinkControl({ editor, active, disabled }: { editor: Editor; active: boolean; disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState("")

  const handleOpenChange = (next: boolean) => {
    if (next) setUrl(editor.getAttributes("link").href ?? "")
    setOpen(next)
  }

  const apply = () => {
    const href = normalizeUrl(url)
    const chain = editor.chain().focus().extendMarkRange("link")
    if (href) chain.setLink({ href }).run()
    else chain.unsetLink().run()
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Toggle
            size="sm"
            aria-label="Insérer un lien"
            title="Insérer un lien"
            pressed={active}
            disabled={disabled}
            className="h-7 min-w-7 px-1.5"
          >
            <Link2 className="size-3.5" />
          </Toggle>
        }
      />
      <PopoverContent align="start" className="w-80">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            apply()
          }}
        >
          <Input
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://exemple.com"
            className="h-7"
          />
          <Button type="submit" size="sm">
            Appliquer
          </Button>
          {active && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Retirer le lien"
              onClick={() => {
                editor.chain().focus().extendMarkRange("link").unsetLink().run()
                setOpen(false)
              }}
            >
              <Link2Off className="size-3.5" />
            </Button>
          )}
        </form>
      </PopoverContent>
    </Popover>
  )
}

export function EmailEditorToolbar({ editor, onAttachClick, disabled }: EmailEditorToolbarProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      bulletList: e.isActive("bulletList"),
      orderedList: e.isActive("orderedList"),
      blockquote: e.isActive("blockquote"),
      link: e.isActive("link"),
      alignLeft: e.isActive({ textAlign: "left" }),
      alignCenter: e.isActive({ textAlign: "center" }),
      alignRight: e.isActive({ textAlign: "right" }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })

  const chain = () => editor.chain().focus()

  return (
    <TooltipProvider delay={400}>
      <div
        role="toolbar"
        aria-label="Mise en forme"
        className="flex flex-wrap items-center gap-0.5 border-b bg-muted/30 px-2 py-1"
      >
        <WithTooltip label="Annuler (Ctrl+Z)">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Annuler"
            disabled={disabled || !state.canUndo}
            onClick={() => chain().undo().run()}
          >
            <Undo2 className="size-3.5" />
          </Button>
        </WithTooltip>
        <WithTooltip label="Rétablir (Ctrl+Y)">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Rétablir"
            disabled={disabled || !state.canRedo}
            onClick={() => chain().redo().run()}
          >
            <Redo2 className="size-3.5" />
          </Button>
        </WithTooltip>

        <ToolbarSeparator />

        <FormatToggle label="Gras (Ctrl+B)" icon={Bold} pressed={state.bold} disabled={disabled} onToggle={() => chain().toggleBold().run()} />
        <FormatToggle label="Italique (Ctrl+I)" icon={Italic} pressed={state.italic} disabled={disabled} onToggle={() => chain().toggleItalic().run()} />
        <FormatToggle label="Souligné (Ctrl+U)" icon={Underline} pressed={state.underline} disabled={disabled} onToggle={() => chain().toggleUnderline().run()} />
        <FormatToggle label="Barré" icon={Strikethrough} pressed={state.strike} disabled={disabled} onToggle={() => chain().toggleStrike().run()} />

        <ToolbarSeparator />

        <FormatToggle label="Liste à puces" icon={List} pressed={state.bulletList} disabled={disabled} onToggle={() => chain().toggleBulletList().run()} />
        <FormatToggle label="Liste numérotée" icon={ListOrdered} pressed={state.orderedList} disabled={disabled} onToggle={() => chain().toggleOrderedList().run()} />
        <FormatToggle label="Citation" icon={Quote} pressed={state.blockquote} disabled={disabled} onToggle={() => chain().toggleBlockquote().run()} />

        <ToolbarSeparator />

        <FormatToggle label="Aligner à gauche" icon={AlignLeft} pressed={state.alignLeft} disabled={disabled} onToggle={() => chain().setTextAlign("left").run()} />
        <FormatToggle label="Centrer" icon={AlignCenter} pressed={state.alignCenter} disabled={disabled} onToggle={() => chain().setTextAlign("center").run()} />
        <FormatToggle label="Aligner à droite" icon={AlignRight} pressed={state.alignRight} disabled={disabled} onToggle={() => chain().setTextAlign("right").run()} />

        <ToolbarSeparator />

        <LinkControl editor={editor} active={state.link} disabled={disabled} />
        <WithTooltip label="Effacer la mise en forme">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Effacer la mise en forme"
            disabled={disabled}
            onClick={() => chain().unsetAllMarks().clearNodes().run()}
          >
            <RemoveFormatting className="size-3.5" />
          </Button>
        </WithTooltip>

        <ToolbarSeparator />

        <WithTooltip label="Joindre des fichiers">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Joindre des fichiers"
            disabled={disabled}
            onClick={onAttachClick}
          >
            <Paperclip className="size-3.5" />
          </Button>
        </WithTooltip>
      </div>
    </TooltipProvider>
  )
}
