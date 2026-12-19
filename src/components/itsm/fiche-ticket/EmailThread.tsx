import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageSquare, Reply } from "lucide-react"
import type { EmailMessage, TicketReplyPayload } from "@/types/fiche-ticket"
import { EmailMessage as EmailMessageComponent } from "./EmailMessage"
import { EmailReplyComposer } from "./EmailReplyComposer"

interface EmailThreadProps {
  emails: EmailMessage[]
  /** Destinataire proposé par défaut (le demandeur du ticket). */
  defaultRecipient?: string
  /** Absent → le bouton « Répondre » n'est pas affiché. */
  onReply?: (payload: TicketReplyPayload) => Promise<void>
}

function EmailThread({ emails, defaultRecipient, onReply }: EmailThreadProps) {
  const [composing, setComposing] = useState(false)
  const lastEmail = emails[emails.length - 1]
  const canReply = !!onReply && !!lastEmail

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-3">
        <MessageSquare size={16} className="text-muted-foreground" />
        <CardTitle className="text-sm font-medium">Fils de discussion</CardTitle>
        <span className="text-xs text-muted-foreground ml-auto">
          {emails.length} message{emails.length !== 1 ? "s" : ""}
        </span>
        {canReply && (
          <Button size="sm" variant="outline" onClick={() => setComposing(true)} disabled={composing}>
            <Reply />
            Répondre
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {emails.map((email) => (
            <EmailMessageComponent key={email.id} email={email} />
          ))}
        </div>
        {canReply && composing && (
          <EmailReplyComposer
            replyTo={lastEmail}
            defaultRecipient={defaultRecipient ?? lastEmail.from}
            onSend={onReply}
            onClose={() => setComposing(false)}
          />
        )}
      </CardContent>
    </Card>
  )
}

export { EmailThread }
