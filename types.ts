
export enum BalloonType {
  DECORATIVE = 'Decorativo',
  HOT_AIR = 'Ar Quente',
  ECOLOGICAL = 'Ecológico'
}

export enum BalloonStatus {
  ACTIVE = 'Ativo',
  INACTIVE = 'Inativo'
}

export interface Balloon {
  id: string;
  name: string;
  type: BalloonType;
  responsible: string;
  description: string;
  imageUrl: string;
  capacity?: number;
  status: BalloonStatus;
  ownerId: string;
}

export interface Event {
  id: string;
  title: string;
  address: string;
  date: string;
  time: string;
  description: string;
  organizer: string;
  organizerId: string;
  balloons: string[]; // IDs of balloons involved
  authorizationUrl?: string;
  participants: string[]; // User IDs
  lat: number;
  lng: number;
  type: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface AppState {
  currentUser: User | null;
  events: Event[];
  balloons: Balloon[];
}
