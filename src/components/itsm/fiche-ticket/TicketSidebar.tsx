import { useState, useEffect, useContext } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { ticketService } from "@/services/ticket.service"
import { technicianService } from "@/services/technician.service"
import { applicationService } from "@/services/application.service"
import type { TicketMetadata } from "@/types/fiche-ticket"
import type { Technician } from "@/types/technician"
import type { TicketStatus } from "@/types/ticket"
import { AuthContext } from "@/context/AuthContext"
import type { Application } from "@/types/application"
import type { EntiteExterne } from "@/types/entiteexterne"
import { entiteExterneService } from "@/services/entiteexterne.service"

interface TicketSidebarProps {
  ticket: TicketMetadata
  onTicketUpdated?: () => void
}

function Field({ label, value, mono }: { label: string; value: string | null | number; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
      <span className={mono ? "text-xs font-mono" : "text-xs"}>
        {value ?? "—"}
      </span>
    </div>
  )
}

function formatDate(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—"
  const date = new Date(value)
  if (isNaN(date.getTime())) return "—"
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function TicketSidebar({ ticket, onTicketUpdated }: TicketSidebarProps) {
  const authContext = useContext(AuthContext)
  const isAdmin = authContext?.user?.role === "Administrateur"
  const currentUserGuid = authContext?.user?.userGuid

  const [open, setOpen] = useState(false)
  const [justificatif, setJustificatif] = useState("")
  const [justificatifError, setJustificatifError] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [technicians, setTechnicians] = useState<Technician[]>([])
  const [selectedTechnician, setSelectedTechnician] = useState<Technician | null>(null)
  const [assignSubmitting, setAssignSubmitting] = useState(false)

  const [appOpen, setAppOpen] = useState(false)
  const [applications, setApplications] = useState<Application[]>([])
  const [selectedApplication, setSelectedApplication] = useState<number | null>(null)
  const [appSubmitting, setAppSubmitting] = useState(false)

  const [transferOpen, setTransferOpen] = useState(false)
  const [entitesExternes, setEntitesExternes] = useState<EntiteExterne[]>([])
  const [selectedEntiteExterne, setSelectedEntiteExterne] = useState<number | null>(null)
  const [explication, setExplication] = useState("")
  const [estDefinitif, setEstDefinitif] = useState(false)
  const [transferSubmitting, setTransferSubmitting] = useState(false)

  const [assignOpen, setAssignOpen] = useState(false)

  const [reassignOpen, setReassignOpen] = useState(false)
  const [reassignSubmitting, setReassignSubmitting] = useState(false)
  const [reassignJustification, setReassignJustification] = useState("")

  const [statusOpen, setStatusOpen] = useState(false)
  const [statuses, setStatuses] = useState<TicketStatus[]>([])
  const [selectedStatusId, setSelectedStatusId] = useState<number | null>(null)
  const [statusSubmitting, setStatusSubmitting] = useState(false)

  const [noteOpen, setNoteOpen] = useState(false)
  const [note, setNote] = useState("")
  const [noteSubmitting, setNoteSubmitting] = useState(false)

  const [closeOpen, setCloseOpen] = useState(false)
  const [selectedConfidence, setSelectedConfidence] = useState<number | null>(null)
  const [closeSubmitting, setCloseSubmitting] = useState(false)

  const [exclureIaOpen, setExclureIaOpen] = useState(false)
  const [exclureIaValue, setExclureIaValue] = useState(true)
  const [exclureIaSubmitting, setExclureIaSubmitting] = useState(false)

  const availableActions = ticket.actionsDisponibles ?? []
  const hasAction = (code: string) => availableActions.includes(code)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!justificatif.trim()) {
      setJustificatifError(true)
      return
    }
    setJustificatifError(false)
    setSubmitting(true)
    try {
      await ticketService.invalidateTicket(ticket.idTicket, justificatif)
      setOpen(false)
      setJustificatif("")
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    // if (!isAdmin) return

    let cancelled = false
    technicianService
      .getAll()
      .then((data) => {
        if (!cancelled) setTechnicians(data)
      })
      .catch(() => {
        if (!cancelled) setTechnicians([])
      })

    return () => {
      cancelled = true
    }
  }, [isAdmin])

  useEffect(() => {
    if (!appOpen) return

    let cancelled = false
    applicationService
      .getAll()
      .then((data) => {
        if (!cancelled) {
          setApplications(data)
          const current = data.find((app) => app.libelle === ticket.application)
          if (current) setSelectedApplication(current.idApplication)
        }
      })
      .catch(() => {
        if (!cancelled) setApplications([])
      })

    return () => {
      cancelled = true
    }
  }, [appOpen, ticket.application])

  useEffect(() => {
    if (!transferOpen) return

    let cancelled = false
    entiteExterneService.getAll()
      .then((data) => {
        if (!cancelled) setEntitesExternes(data)
      })
      .catch(() => {
        if (!cancelled) setEntitesExternes([])
      })

    return () => {
      cancelled = true
    }
  }, [transferOpen])

  useEffect(() => {
    if (!statusOpen) return

    let cancelled = false
    ticketService.getNextStatuts(ticket.idTicket)
      .then((data) => {
        if (!cancelled) {
          setStatuses(data)
          const current = data.find((s) => s.libelle === ticket.status)
          if (current) setSelectedStatusId(current.idStatut)
        }
      })
      .catch(() => {
        if (!cancelled) setStatuses([])
      })

    return () => {
      cancelled = true
    }
  }, [statusOpen, ticket.status, ticket.idTicket])

  const handleAssign = async () => {
    if (!isAdmin && !currentUserGuid) return
    if (isAdmin && !selectedTechnician) return

    setAssignSubmitting(true)
    try {
      const userGuid = isAdmin ? selectedTechnician!.userGuid : currentUserGuid!
      await ticketService.assignTickets([ticket.idTicket], userGuid)
      setAssignOpen(false)
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setAssignSubmitting(false)
    }
  }

  const handleReassign = async () => {
    if (!selectedTechnician || !reassignJustification.trim()) return

    setReassignSubmitting(true)
    try {
      await ticketService.reassignTicket([ticket.idTicket], selectedTechnician.userGuid, reassignJustification.trim())
      setReassignOpen(false)
      setReassignJustification("")
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setReassignSubmitting(false)
    }
  }

  const handleApplicationUpdate = async () => {
    if (selectedApplication === null) return

    setAppSubmitting(true)
    try {
      await ticketService.updateTicketApplication(ticket.idTicket, selectedApplication)
      setAppOpen(false)
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setAppSubmitting(false)
    }
  }

  const handleTransfer = async () => {
    if (selectedEntiteExterne === null) return

    setTransferSubmitting(true)
    try {
      await ticketService.transferTicket(ticket.idTicket, {
        identiteexterne: selectedEntiteExterne,
        explication,
        estDefinitif,
      })
      setTransferOpen(false)
      setSelectedEntiteExterne(null)
      setExplication("")
      setEstDefinitif(false)
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setTransferSubmitting(false)
    }
  }

  const handleStatusUpdate = async () => {
    if (selectedStatusId === null) return

    setStatusSubmitting(true)
    try {
      await ticketService.updateTicketStatus(ticket.idTicket, selectedStatusId)
      setStatusOpen(false)
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setStatusSubmitting(false)
    }
  }

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    setNoteSubmitting(true)
    try {
      await ticketService.addComment(ticket.idTicket, note)
      setNoteOpen(false)
      setNote("")
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setNoteSubmitting(false)
    }
  }

  const handleCloseTicket = async () => {
    if (selectedConfidence === null) return

    setCloseSubmitting(true)
    try {
      await ticketService.closeTicket(ticket.idTicket, selectedConfidence)
      setCloseOpen(false)
      setSelectedConfidence(null)
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setCloseSubmitting(false)
    }
  }

  const handleExclureConnaissancesIa = async () => {
    setExclureIaSubmitting(true)
    try {
      await ticketService.updateExclureConnaissancesIa(ticket.idTicket, exclureIaValue)
      setExclureIaOpen(false)
      onTicketUpdated?.()
    } catch {
      // handle error
    } finally {
      setExclureIaSubmitting(false)
    }
  }

  return (
    <aside className="w-full lg:w-80 space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Métadonnées du ticket</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Field label="N° Ticket" value={ticket.numeroTicket} mono />
          <Field label="Statut" value={ticket.status} />
          <Field label="Priorité" value={ticket.priority} />
          <Field label="Application" value={ticket.application} />
          <Field label="Criticité" value={ticket.criticite} />
          <Field label="Demandeur" value={ticket.requester} />
          <Field label="Direction" value={ticket.direction} />
          <Field label="Assigné à" value={ticket.assignedTo} />
          <Field label="Date création" value={formatDate(ticket.createdAt)} />
          <Field label="SLA (heures)" value={ticket.sla} />
          <Field label="Deadline résolution" value={formatDate(ticket.deadlineResolution)} />
          <Field label="Date clôture" value={formatDate(ticket.closedAt)} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-xs">
          {hasAction("Close") && (
            <Dialog key="close-ticket" open={closeOpen} onOpenChange={setCloseOpen}>
              <DialogTrigger
                render={
                  <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                    Fermer le ticket
                  </span>
                }
                nativeButton={false}
              />
              <DialogContent className="w-full max-w-md">
                <DialogTitle className="text-sm font-medium mb-2">
                  Fermer le ticket {ticket.numeroTicket}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mb-3">
                  Sélectionnez le niveau de confiance de la cause racine.
                </DialogDescription>
                <div className="space-y-3">
                  <Select
                    value={selectedConfidence !== null ? String(selectedConfidence) : ""}
                    onValueChange={(value) => setSelectedConfidence(Number(value))}
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Sélectionner un niveau de confiance">
                        {(value) => {
                          const labels: Record<string, string> = {
                            "0": "Inconnu",
                            "1": "Cause racine identifiée",
                            "2": "Correction rapide sans cause racine",
                          }
                          return labels[value] ?? "Sélectionner un niveau de confiance"
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Inconnu</SelectItem>
                      <SelectItem value="1">Cause racine identifiée</SelectItem>
                      <SelectItem value="2">Correction rapide sans cause racine</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex justify-end gap-2">
                    <DialogClose
                      render={
                        <Button variant="outline" size="sm" type="button">
                          Annuler
                        </Button>
                      }
                      nativeButton={false}
                    />
                    <Button size="sm" onClick={handleCloseTicket} disabled={closeSubmitting || selectedConfidence === null}>
                      {closeSubmitting ? "Fermeture..." : "Fermer"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
          <Dialog key="exclure-connaissances-ia" open={exclureIaOpen} onOpenChange={setExclureIaOpen}>
            <DialogTrigger
              render={
                <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                  Gérer les connaissances de l'IA
                </span>
              }
              nativeButton={false}
            />
            <DialogContent className="w-full max-w-md">
              <DialogTitle className="text-sm font-medium mb-2">
                Connaissances IA du ticket {ticket.numeroTicket}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mb-3">
                Choisissez si ce ticket doit servir de référence pour les suggestions de l'IA.
              </DialogDescription>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="exclure-connaissances-ia"
                    checked={exclureIaValue}
                    onCheckedChange={(checked) => setExclureIaValue(checked === true)}
                  />
                  <label htmlFor="exclure-connaissances-ia" className="text-xs text-foreground cursor-pointer">
                    Exclure des connaissances IA
                  </label>
                </div>
                <div className="flex justify-end gap-2">
                  <DialogClose
                    render={
                      <Button variant="outline" size="sm" type="button">
                        Annuler
                      </Button>
                    }
                    nativeButton={false}
                  />
                  <Button size="sm" onClick={handleExclureConnaissancesIa} disabled={exclureIaSubmitting}>
                    {exclureIaSubmitting ? "Envoi..." : "Enregistrer"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          {hasAction("AskForReject") && (
            <Dialog key="ask-for-reject" open={open} onOpenChange={setOpen}>
              <DialogTrigger
                render={
                  <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                    Invalider le ticket
                  </span>
                }
                nativeButton={false}
              />
              <DialogContent className="w-full max-w-md">
                <DialogTitle className="text-sm font-medium mb-2">
                  Invalider le ticket {ticket.numeroTicket}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mb-3">
                  Fournissez un justificatif pour cette invalidation.
                </DialogDescription>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <textarea
                    value={justificatif}
                    onChange={(e) => {
                      setJustificatif(e.target.value)
                      setJustificatifError(false)
                    }}
                    placeholder="Justificatif..."
                    className={`w-full border rounded-none px-2 py-1.5 text-sm min-h-[80px] ${justificatifError ? "border-destructive" : ""}`}
                    required
                  />
                  {justificatifError && (
                    <span className="text-[10px] text-destructive">Veuillez remplir ce champ.</span>
                  )}
                  <div className="flex justify-end gap-2">
                    <DialogClose
                      render={
                        <Button variant="outline" size="sm" type="button">
                          Annuler
                        </Button>
                      }
                    />
                    <Button type="submit" size="sm" disabled={submitting}>
                      {submitting ? "Envoi..." : "Soumettre"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
          {hasAction("ModifyApplication") && (
            <Dialog key="modify-application" open={appOpen} onOpenChange={setAppOpen}>
              <DialogTrigger
                render={
                  <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                    Modifier l'application
                  </span>
                }
                nativeButton={false}
              />
              <DialogContent className="w-full max-w-md">
                <DialogTitle className="text-sm font-medium mb-2">
                  Indiquer l'application
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mb-3">
                  Sélectionnez une nouvelle application pour ce ticket.
                </DialogDescription>
                <div className="space-y-3">
                  <Select
                    value={selectedApplication !== null ? String(selectedApplication) : ""}
                    onValueChange={(value) => setSelectedApplication(Number(value))}
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Sélectionner une application">
                        {(value) => {
                          const app = applications.find((a) => String(a.idApplication) === value)
                          return app ? app.libelle : "Sélectionner une application"
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {applications.map((app) => (
                        <SelectItem key={app.idApplication} value={String(app.idApplication)}>
                          {app.libelle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex justify-end gap-2">
                    <DialogClose
                      render={
                        <Button variant="outline" size="sm" type="button">
                          Annuler
                        </Button>
                      }
                      nativeButton={false}
                    />
                    <Button size="sm" onClick={handleApplicationUpdate} disabled={appSubmitting || selectedApplication === null}>
                      {appSubmitting ? "Envoi..." : "Enregistrer"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
          {hasAction("ChangeStatus") && (
            <Dialog key="change-status" open={statusOpen} onOpenChange={setStatusOpen}>
              <DialogTrigger
                render={
                  <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                    Changer le statut du ticket
                  </span>
                }
                nativeButton={false}
              />
              <DialogContent className="w-full max-w-md">
                <DialogTitle className="text-sm font-medium mb-2">
                  Changer le statut du ticket
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mb-3">
                  Sélectionnez un nouveau statut pour ce ticket.
                </DialogDescription>
                <div className="space-y-3">
                  <Select
                    value={selectedStatusId !== null ? String(selectedStatusId) : ""}
                    onValueChange={(value) => setSelectedStatusId(Number(value))}
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Sélectionner un statut">
                        {(value) => {
                          const status = statuses.find((s) => String(s.idStatut) === value)
                          return status ? status.libelle : "Sélectionner un statut"
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status.idStatut} value={String(status.idStatut)}>
                          {status.libelle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex justify-end gap-2">
                    <DialogClose
                      render={
                        <Button variant="outline" size="sm" type="button">
                          Annuler
                        </Button>
                      }
                      nativeButton={false}
                    />
                    <Button size="sm" onClick={handleStatusUpdate} disabled={statusSubmitting || selectedStatusId === null}>
                      {statusSubmitting ? "Envoi..." : "Enregistrer"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
          {hasAction("Transfer") && (
            <Dialog key="transfer" open={transferOpen} onOpenChange={setTransferOpen}>
              <DialogTrigger
                render={
                  <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                    Transférer le ticket
                  </span>
                }
                nativeButton={false}
              />
              <DialogContent className="w-full max-w-md">
                <DialogTitle className="text-sm font-medium mb-2">
                  Transférer le ticket
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mb-3">
                  Sélectionnez une entité externe et fournissez une explication.
                </DialogDescription>
                <div className="space-y-3">
                  <Select
                    value={selectedEntiteExterne !== null ? String(selectedEntiteExterne) : ""}
                    onValueChange={(value) => setSelectedEntiteExterne(Number(value))}
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Sélectionner une entité externe">
                        {(value) => {
                          const entite = entitesExternes.find((e) => String(e.idEntiteExterne) === value)
                          return entite ? entite.nom : "Sélectionner une entité externe"
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {entitesExternes.map((entite) => (
                        <SelectItem key={entite.idEntiteExterne} value={String(entite.idEntiteExterne)}>
                          {entite.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <textarea
                    value={explication}
                    onChange={(e) => setExplication(e.target.value)}
                    placeholder="Explication..."
                    className="w-full border rounded-none px-2 py-1.5 text-sm min-h-[80px]"
                    required
                  />
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="est-definitif"
                      checked={estDefinitif}
                      onCheckedChange={(checked) => setEstDefinitif(checked === true)}
                    />
                    <label htmlFor="est-definitif" className="text-xs text-foreground cursor-pointer">
                      Est définitif
                    </label>
                  </div>
                  <div className="flex justify-end gap-2">
                    <DialogClose
                      render={
                        <Button variant="outline" size="sm" type="button">
                          Annuler
                        </Button>
                      }
                    />
                    <Button size="sm" onClick={handleTransfer} disabled={transferSubmitting || selectedEntiteExterne === null}>
                      {transferSubmitting ? "Envoi..." : "Transférer"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
          {hasAction("Assign") &&
            (isAdmin ? (
              <Dialog key="reassign-admin" open={assignOpen} onOpenChange={setAssignOpen}>
                <DialogTrigger
                  render={
                    <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                      Assigner
                    </span>
                  }
                  nativeButton={false}
                />
                <DialogContent className="w-full max-w-md">
                  <DialogTitle className="text-sm font-medium mb-2">
                    Assigner le ticket
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mb-3">
                    Sélectionnez un technicien pour assigner ce ticket.
                  </DialogDescription>
                  <div className="space-y-3">
                    <Select
                      value={selectedTechnician ? String(selectedTechnician.userGuid) : ""}
                      onValueChange={(value) => {
                        const tech = technicians.find((t) => String(t.userGuid) === value) || null
                        setSelectedTechnician(tech)
                      }}
                    >
                      <SelectTrigger size="sm" className="w-full">
                        <SelectValue placeholder="Choisir un technicien">
                          {(value) => {
                            const tech = technicians.find((t) => String(t.userGuid) === value)
                            return tech ? (tech.prenom ? `${tech.prenom} ${tech.nom}` : tech.nom) : "Choisir un technicien"
                          }}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {technicians.map((tech) => (
                          <SelectItem key={tech.userGuid} value={String(tech.userGuid)}>
                            {tech.prenom ? `${tech.prenom} ${tech.nom}` : tech.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="flex justify-end gap-2">
                      <DialogClose
                        render={
                          <Button variant="outline" size="sm" type="button">
                            Annuler
                          </Button>
                        }
                        nativeButton={false}
                      />
                      <Button size="sm" onClick={handleAssign} disabled={assignSubmitting || !selectedTechnician}>
                        {assignSubmitting ? "Assignation..." : "Assigner"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            ) : (
              <span
                key="reassign-user"
                className="text-muted-foreground cursor-pointer hover:text-foreground"
                onClick={handleAssign}
              >
                S'assigner
              </span>
            ))}
          {hasAction("Reassign") && (
            <Dialog key="reassign" open={reassignOpen} onOpenChange={setReassignOpen}>
              <DialogTrigger
                render={
                  <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                    Réassigner
                  </span>
                }
                nativeButton={false}
              />
              <DialogContent className="w-full max-w-md">
                <DialogTitle className="text-sm font-medium mb-2">
                  Réassigner le ticket {ticket.numeroTicket}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mb-3">
                  Sélectionnez un technicien et fournissez une justification.
                </DialogDescription>
                <div className="space-y-3">
                  <Select
                    value={selectedTechnician ? String(selectedTechnician.userGuid) : ""}
                    onValueChange={(value) => {
                      const tech = technicians.find((t) => String(t.userGuid) === value) || null
                      setSelectedTechnician(tech)
                    }}
                  >
                    <SelectTrigger size="sm" className="w-full">
                      <SelectValue placeholder="Choisir un technicien">
                        {(value) => {
                          const tech = technicians.find((t) => String(t.userGuid) === value)
                          return tech ? (tech.prenom ? `${tech.prenom} ${tech.nom}` : tech.nom) : "Choisir un technicien"
                        }}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {technicians.map((tech) => (
                        <SelectItem key={tech.userGuid} value={String(tech.userGuid)}>
                          {tech.prenom ? `${tech.prenom} ${tech.nom}` : tech.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <textarea
                    value={reassignJustification}
                    onChange={(e) => setReassignJustification(e.target.value)}
                    placeholder="Justification..."
                    className="w-full border rounded-none px-2 py-1.5 text-sm min-h-[80px]"
                    required
                  />
                  <div className="flex justify-end gap-2">
                    <DialogClose
                      render={
                        <Button variant="outline" size="sm" type="button">
                          Annuler
                        </Button>
                      }
                      nativeButton={false}
                    />
                    <Button size="sm" onClick={handleReassign} disabled={reassignSubmitting || !selectedTechnician || !reassignJustification.trim()}>
                      {reassignSubmitting ? "Envoi..." : "Réassigner"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
            <Dialog key="add-note" open={noteOpen} onOpenChange={setNoteOpen}>
              <DialogTrigger
                render={
                  <span className="text-muted-foreground cursor-pointer hover:text-foreground">
                    Ajouter une note
                  </span>
                }
                nativeButton={false}
              />
              <DialogContent className="w-full max-w-md">
                <DialogTitle className="text-sm font-medium mb-2">
                  Ajouter une note interne
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mb-3">
                  Cette note sera ajoutée aux commentaires internes du ticket.
                </DialogDescription>
                <form onSubmit={handleAddNote} className="space-y-3">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Votre note..."
                    className="w-full border rounded-none px-2 py-1.5 text-sm min-h-[80px]"
                    required
                  />
                  <div className="flex justify-end gap-2">
                    <DialogClose
                      render={
                        <Button variant="outline" size="sm" type="button">
                          Annuler
                        </Button>
                      }
                      nativeButton={false}
                    />
                    <Button type="submit" size="sm" disabled={noteSubmitting || !note.trim()}>
                      {noteSubmitting ? "Envoi..." : "Ajouter"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
        </CardContent>
      </Card>
    </aside>
  )
}

export { TicketSidebar }
