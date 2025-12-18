
import { BalloonType, BalloonStatus, Balloon, Event } from './types';

export const INITIAL_BALLOONS: Balloon[] = [
  {
    id: 'b1',
    name: 'Céu Azul',
    type: BalloonType.HOT_AIR,
    responsible: 'Capitão Silva',
    description: 'Um balão majestoso para voos panorâmicos.',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
    capacity: 4,
    status: BalloonStatus.ACTIVE,
    ownerId: 'u1'
  },
  {
    id: 'b2',
    name: 'Eco-Flyer',
    type: BalloonType.ECOLOGICAL,
    responsible: 'Ana Souza',
    description: 'Balão movido a tecnologias sustentáveis.',
    imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=800',
    capacity: 2,
    status: BalloonStatus.ACTIVE,
    ownerId: 'u2'
  }
];

export const INITIAL_EVENTS: Event[] = [
  {
    id: 'e1',
    title: 'Festival de Primavera Boituva',
    address: 'Centro de Paraquedismo, Boituva - SP',
    date: '2024-05-15',
    time: '06:00',
    description: 'O maior festival da região com mais de 20 balões simultâneos.',
    organizer: 'Associação de Voo Livre',
    organizerId: 'u1',
    balloons: ['b1', 'b2'],
    participants: ['u2'],
    lat: -23.2847,
    lng: -47.6744,
    type: 'Festival'
  },
  {
    id: 'e2',
    title: 'Amanhecer na Serra',
    address: 'Pico da Ibituruna, Governador Valadares - MG',
    date: '2024-06-20',
    time: '05:30',
    description: 'Uma experiência única de voo sobre as montanhas de Minas Gerais.',
    organizer: 'Minas Balonismo',
    organizerId: 'u2',
    balloons: ['b2'],
    participants: [],
    lat: -18.8333,
    lng: -41.9500,
    type: 'Expedição'
  }
];
