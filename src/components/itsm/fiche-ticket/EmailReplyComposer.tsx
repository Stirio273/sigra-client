import { useRef, useState, type DragEvent } from "react"
import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import TextAlign from "@tiptap/extension-text-align"
import Placeholder from "@tiptap/extension-placeholder"
import { FileText, Loader2, MoreHorizontal, Reply, Send, Trash2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { EmailMessage, TicketReplyPayload } from "@/types/fiche-ticket"
import { EmailEditorToolbar } from "./EmailEditorToolbar"

const MAX_FILE_BYTES = 10 * 1024 * 1024 // 10 MB par fichier
const MAX_TOTAL_BYTES = 25 * 1024 * 1024 // 25 MB au total (comme Gmail / Outlook)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface EmailReplyComposerProps {
  replyTo: EmailMessage
  defaultRecipient: string
  onSend: (payload: TicketReplyPayload) => Promise<void>
  onClose: () => void
}

function formatBytes(bytes: number) {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${bytes} B`
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function parseEmails(value: string) {
  return value
    .split(/[,;\s]+/)
    .map((v) => v.trim())
    .filter(Boolean)
}

function replySubject(subject: string) {
  return /^(re|rép|rep)\s*:/i.test(subject.trim()) ? subject : `RE: ${subject}`
}

function quoteHeader(email: EmailMessage) {
  const date = new Date(email.date).toLocaleString("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  })
  return `Le ${date}, ${email.fromName} <${email.from}> a écrit :`
}

function quotedHtml(email: EmailMessage) {
  const body = escapeHtml(email.body).replace(/\r?\n/g, "<br>")
  return `<p>${escapeHtml(quoteHeader(email))}</p><blockquote style="margin:0 0 0 .8ex;border-left:1px solid #ccc;padding-left:1ex">${body}</blockquote>`
}

function quotedText(email: EmailMessage) {
  const body = email.body
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join("\n")
  return `${quoteHeader(email)}\n${body}`
}

function RecipientField({
  label,
  value,
  onChange,
  invalid,
  disabled,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  disabled?: boolean
  children?: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-2 border-b px-3 py-1.5">
      <label className="w-12 shrink-0 text-xs text-muted-foreground">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-label={label}
        className={cn(
          "h-6 min-w-0 flex-1 bg-transparent font-mono text-xs outline-none placeholder:text-muted-foreground",
          invalid && "text-destructive"
        )}
        placeholder="adresse@exemple.com"
      />
      {children}
    </div>
  )
}

export function EmailReplyComposer({ replyTo, defaultRecipient, onSend, onClose }: EmailReplyComposerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [to, setTo] = useState(defaultRecipient)
  const [cc, setCc] = useState("")
  const [bcc, setBcc] = useState("")
  const [showCc, setShowCc] = useState(false)
  const [showBcc, setShowBcc] = useState(false)
  const [subject, setSubject] = useState(replySubject(replyTo.subject))
  const [files, setFiles] = useState<File[]>([])
  const [showQuote, setShowQuote] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isEmpty, setIsEmpty] = useState(true)

  // Ref miroir : les handlers de l'éditeur (drop / paste) sont capturés une seule fois.
  const filesRef = useRef<File[]>([])
  const updateFiles = (next: File[]) => {
    filesRef.current = next
    setFiles(next)
  }

  const addFiles = (incoming: FileList | File[]) => {
    const list = Array.from(incoming)
    if (list.length === 0) return
    const next = [...filesRef.current]
    let total = next.reduce((sum, f) => sum + f.size, 0)
    const rejected: string[] = []
    for (const file of list) {
      const duplicate = next.some(
        (f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
      )
      if (duplicate) continue
      if (file.size > MAX_FILE_BYTES || total + file.size > MAX_TOTAL_BYTES) {
        rejected.push(file.name)
        continue
      }
      next.push(file)
      total += file.size
    }
    updateFiles(next)
    setError(
      rejected.length > 0
        ? `Fichier(s) ignoré(s) : ${rejected.join(", ")}. Limite : ${formatBytes(MAX_FILE_BYTES)} par fichier, ${formatBytes(MAX_TOTAL_BYTES)} au total.`
        : null
    )
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      TextAlign.configure({ types: ["paragraph"] }),
      Placeholder.configure({ placeholder: "Rédigez votre réponse…" }),
    ],
    autofocus: "end",
    editorProps: {
      attributes: {
        class: "reply-editor min-h-40 max-h-[50vh] overflow-y-auto px-3 py-2 text-xs leading-relaxed outline-none",
        "aria-label": "Corps du message",
      },
      // Fichiers glissés / collés dans l'éditeur → pièces jointes
      handleDrop: (_view, event) => {
        const dropped = (event as globalThis.DragEvent).dataTransfer?.files
        if (dropped && dropped.length > 0) {
          event.preventDefault()
          addFiles(dropped)
          return true
        }
        return false
      },
      handlePaste: (_view, event) => {
        const pasted = event.clipboardData?.files
        if (pasted && pasted.length > 0) {
          event.preventDefault()
          addFiles(pasted)
          return true
        }
        return false
      },
    },
    onUpdate: ({ editor: e }) => setIsEmpty(e.isEmpty),
  })

  const toList = parseEmails(to)
  const ccList = parseEmails(cc)
  const bccList = parseEmails(bcc)
  const invalidTo = toList.some((e) => !EMAIL_RE.test(e))
  const invalidCc = ccList.some((e) => !EMAIL_RE.test(e))
  const invalidBcc = bccList.some((e) => !EMAIL_RE.test(e))
  const totalSize = files.reduce((sum, f) => sum + f.size, 0)

  const canSend =
    !!editor && !sending && toList.length > 0 && !invalidTo && !invalidCc && !invalidBcc && !isEmpty

  const handleSend = async () => {
    if (!editor || !canSend) return
    setSending(true)
    setError(null)
    editor.setEditable(false)
    try {
      await onSend({
        to: toList,
        cc: ccList,
        bcc: bccList,
        subject: subject.trim() || replySubject(replyTo.subject),
        bodyHtml: `${editor.getHTML()}<br>${quotedHtml(replyTo)}`,
        bodyText: `${editor.getText({ blockSeparator: "\n\n" })}\n\n${quotedText(replyTo)}`,
        inReplyToEmailId: Number.isFinite(Number(replyTo.id)) ? Number(replyTo.id) : undefined,
        attachments: files,
      })
      onClose()
    } catch {
      setError("L'envoi de la réponse a échoué. Veuillez réessayer.")
      editor.setEditable(true)
    } finally {
      setSending(false)
    }
  }

  const handleDiscard = () => {
    const dirty = !isEmpty || files.length > 0
    if (dirty && !window.confirm("Supprimer ce brouillon ?")) return
    onClose()
  }

  const onContainerDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes("Files")) return
    e.preventDefault()
    setDragging(true)
  }

  const onContainerDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
  }

  const onContainerDrop = (e: DragEvent<HTMLDivElement>) => {
    setDragging(false)
    if (e.dataTransfer.files.length === 0) return
    e.preventDefault()
    addFiles(e.dataTransfer.files)
  }

  return (
    <div
      className="relative m-4 border bg-background shadow-sm"
      onDragOver={onContainerDragOver}
      onDragLeave={onContainerDragLeave}
      onDrop={onContainerDrop}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault()
          handleSend()
        }
      }}
    >
      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-primary bg-background/90 text-xs text-primary">
          <Upload className="size-5" />
          Déposez les fichiers pour les joindre
        </div>
      )}

      <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-1.5">
        <Reply className="size-3.5 text-muted-foreground" />
        <span className="text-xs font-medium">Répondre</span>
        <span className="truncate text-xs text-muted-foreground">à {replyTo.fromName}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="ml-auto"
          aria-label="Fermer"
          onClick={handleDiscard}
          disabled={sending}
        >
          <X />
        </Button>
      </div>

      <RecipientField label="À" value={to} onChange={setTo} invalid={invalidTo} disabled={sending}>
        <div className="flex shrink-0 gap-1 text-xs text-muted-foreground">
          {!showCc && (
            <button type="button" className="hover:text-foreground hover:underline" onClick={() => setShowCc(true)}>
              Cc
            </button>
          )}
          {!showBcc && (
            <button type="button" className="hover:text-foreground hover:underline" onClick={() => setShowBcc(true)}>
              Cci
            </button>
          )}
        </div>
      </RecipientField>
      {showCc && <RecipientField label="Cc" value={cc} onChange={setCc} invalid={invalidCc} disabled={sending} />}
      {showBcc && <RecipientField label="Cci" value={bcc} onChange={setBcc} invalid={invalidBcc} disabled={sending} />}

      <div className="flex items-center gap-2 border-b px-3 py-1.5">
        <label className="w-12 shrink-0 text-xs text-muted-foreground">Objet</label>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          disabled={sending}
          aria-label="Objet"
          className="h-6 min-w-0 flex-1 bg-transparent text-xs outline-none"
        />
      </div>

      {editor && (
        <EmailEditorToolbar
          editor={editor}
          disabled={sending}
          onAttachClick={() => fileInputRef.current?.click()}
        />
      )}

      <EditorContent editor={editor} />

      <div className="px-3 pb-2">
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          aria-label={showQuote ? "Masquer le message d'origine" : "Afficher le message d'origine"}
          title={showQuote ? "Masquer le message d'origine" : "Afficher le message d'origine"}
          onClick={() => setShowQuote((v) => !v)}
        >
          <MoreHorizontal />
        </Button>
        {showQuote && (
          <div className="mt-2 text-xs text-muted-foreground">
            <p>{quoteHeader(replyTo)}</p>
            <blockquote className="mt-1 border-l-2 pl-2 whitespace-pre-line">{replyTo.body}</blockquote>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="border-t px-3 py-2">
          <div className="mb-1.5 text-xs text-muted-foreground">
            {files.length} pièce{files.length > 1 ? "s" : ""} jointe{files.length > 1 ? "s" : ""} · {formatBytes(totalSize)}
          </div>
          <ul className="flex flex-wrap gap-2">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}`}
                className="flex max-w-64 items-center gap-2 border bg-muted/30 py-1 pr-1 pl-2"
              >
                <FileText className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate text-xs" title={file.name}>
                  {file.name}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(file.size)}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Retirer ${file.name}`}
                  disabled={sending}
                  onClick={() => updateFiles(files.filter((_, i) => i !== index))}
                >
                  <X />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <div className="border-t px-3 py-2 text-xs text-destructive">{error}</div>}

      <div className="flex items-center gap-2 border-t px-3 py-2">
        <Button type="button" size="sm" onClick={handleSend} disabled={!canSend}>
          {sending ? <Loader2 className="animate-spin" /> : <Send />}
          {sending ? "Envoi..." : "Envoyer"}
        </Button>
        <span className="hidden text-xs text-muted-foreground sm:inline">Ctrl+Entrée pour envoyer</span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="ml-auto"
          aria-label="Supprimer le brouillon"
          title="Supprimer le brouillon"
          onClick={handleDiscard}
          disabled={sending}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files)
          e.target.value = ""
        }}
      />
    </div>
  )
}

export default EmailReplyComposer
