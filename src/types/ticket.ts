/**
 * Frontend model matching the actual API response.
 */

/** A full ticket record as returned by the backend. */
export type Ticket = {
  idTicket: number;
  numeroTicket: string;
  dateCreation: string;
  application: number | null;
  criticite: { libelle?: string } | null;
  statut: { libelle?: string } | null;
  technicienAssigne: { email?: string } | null;
  demandeurEmail: string;
  subject: string;
  demandeurDirection: string;
  dateCloture: string | null;
  dureeSla: number;
  deadlineResolution: string | null;
  exclureConnaissancesIa: boolean;
};

/** Paginated API response shape. */
export type PaginatedResponse<T> = {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

/** Fields required when creating a new ticket. */
export type TicketCreate = Pick<
  Ticket,
  | "numeroTicket"
  | "statut"
  | "technicienAssigne"
  | "demandeurEmail"
  | "demandeurDirection"
  | "dureeSla"
>;

/** Fields that can be updated on a ticket. */
export type TicketUpdate = Partial<
  Pick<
    Ticket,
    | "numeroTicket"
    | "statut"
    | "technicienAssigne"
    | "dateCreation"
    | "dateCloture"
    | "dureeSla"
  >
>;

export type TicketDetailNavigation = {
  idApplication?: number;
  libelle?: string;
  idCriticite?: number;
  idStatut?: number;
  idTechnicienAssigne?: number;
  nom?: string;
  prenom?: string;
  email?: string;
};

export type TicketDetailEmailSource = {
  idEmailSource: number;
  messageIdGraph: string;
  conversationIdGraph: string;
  expediteur: string;
  objet: string;
  corpsEmail: string;
  dateReception: string;
  estEmailInitial: boolean;
  piecesJointes: TicketDetailAttachment[];
};

export type TicketDetailAttachment = {
  idPieceJointe: number;
  nomFichier: string;
  chemin: string;
  tailleOctets: number;
  typeMime: string;
};

export type TicketDetail = Ticket & {
  application?: TicketDetailNavigation;
  criticite?: TicketDetailNavigation;
  statut?: TicketDetailNavigation;
  technicienAssigne?: TicketDetailNavigation;
  emailsSources: TicketDetailEmailSource[];
  commentaires: unknown[];
  escalades: unknown[];
  historiqueStatuts: unknown[];
  notifications: unknown[];
  reassignations: unknown[];
  rejet: Rejet | null;
  actionsDisponibles?: string[];
};

export type RejetAuteur = {
  nom: string;
  prenom: string;
  email: string;
  userGuid: string;
};

export type Rejet = {
  rejetId: number;
  ticketId: number;
  auteur: RejetAuteur;
  justificatif: string;
  dateProposition: string;
  idValidateur: number | null;
  decision: boolean | null;
  dateDecision: string | null;
};

export type TicketStatus = {
  idStatut: number;
  libelle: string;
};
