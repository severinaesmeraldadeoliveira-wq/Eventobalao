
import React from 'react';
import { Link } from 'react-router-dom';
import { Event, Balloon, User } from '../types';
import { Calendar, Wind, Users, ArrowRight, MapPin } from 'lucide-react';

interface DashboardProps {
  events: Event[];
  balloons: Balloon[];
  currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ events, balloons, currentUser }) => {
  const upcomingEvents = [...events]
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  const stats = [
    { label: 'Eventos Ativos', value: events.length, icon: <Calendar className="w-6 h-6 text-blue-500" />, color: 'bg-blue-50' },
    { label: 'Balões Registrados', value: balloons.length, icon: <Wind className="w-6 h-6 text-green-500" />, color: 'bg-green-50' },
    { label: 'Sua Participação', value: events.filter(e => e.participants.includes(currentUser.id)).length, icon: <Users className="w-6 h-6 text-purple-500" />, color: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-800">Olá, {currentUser.name}!</h1>
        <p className="text-slate-500 mt-1">Veja o que está acontecendo nos céus hoje.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className={`${stat.color} p-6 rounded-2xl border border-white shadow-sm flex items-center justify-between`}>
            <div>
              <p className="text-sm text-slate-600 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-sm">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800">Eventos em Destaque</h2>
          <Link to="/events" className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:underline">
            Ver todos <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcomingEvents.map(event => (
            <Link 
              to={`/events/${event.id}`} 
              key={event.id}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all"
            >
              <div className="h-40 bg-slate-100 relative overflow-hidden">
                <img 
                  src={`https://picsum.photos/seed/${event.id}/800/600`} 
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-blue-600">
                  {event.type}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-slate-800 text-lg mb-2 group-hover:text-blue-600 transition-colors">{event.title}</h3>
                <div className="space-y-2 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(event.date).toLocaleDateString('pt-BR')} às {event.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{event.address}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-blue-600 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="relative z-10 max-w-lg">
          <h2 className="text-2xl font-bold mb-4">Organize seu próprio evento!</h2>
          <p className="text-blue-100 mb-6">Todos os usuários podem registrar novos eventos de balonismo. Clique no botão abaixo para começar.</p>
          <Link 
            to="/create-event" 
            className="inline-block bg-white text-blue-600 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors"
          >
            Adicionar Evento
          </Link>
        </div>
        <Wind className="absolute right-[-40px] bottom-[-40px] w-64 h-64 text-blue-500/30 rotate-12" />
      </section>
    </div>
  );
};

export default Dashboard;
