export type TicketMetadata = {
  idTicket: number
  numeroTicket: string
  subject: string
  status: string
  priority: string
  createdAt: string
  requester: string
  direction: string
  sla: number
  deadlineResolution: string | null
  closedAt: string | null
  assignedTo: string | null
  application: string
  criticite: string
  actionsDisponibles?: string[]
  exclureConnaissancesIa?: boolean
}

export type EmailMessage = {
  id: string
  from: string
  fromName: string
  to: string
  cc?: string[]
  date: string
  subject: string
  body: string
}

export type Attachment = {
  id: string
  name: string
  size: string
  type: string
  sizeBytes: number
  path: string
}

export type TicketComment = {
  idCommentaire: number
  idTicket: number
  idAuteur: number
  auteurNom: string
  auteurPrenom: string
  contenu: string
  dateCreation: string
}

export type TicketReplyPayload = {
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  bodyHtml: string
  bodyText: string
  inReplyToEmailId?: number
  attachments: File[]
}
