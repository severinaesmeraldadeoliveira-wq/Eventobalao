
import React, { useState } from 'react';
import { User, Event, Balloon } from '../types';
import { Settings, MapPin, Calendar, Wind, ChevronRight, Bell, Shield, Trash2, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProfileProps {
  currentUser: User;
  events: Event[];
  balloons: Balloon[];
  onDeleteEvent: (id: string) => Promise<boolean>;
}

const Profile: React.FC<ProfileProps> = ({ currentUser, events, balloons, onDeleteEvent }) => {
  const myEvents = events.filter(e => e.organizerId === currentUser.id);
  const participatingEvents = events.filter(e => e.participants?.includes(currentUser.id));
  const myBalloons = balloons.filter(b => b.ownerId === currentUser.id);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (e: React.MouseEvent, eventId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (deletingId) return;

    setDeletingId(eventId);
    try {
      await onDeleteEvent(eventId);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="relative">
            <img 
              src={currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.name}&size=200`} 
              className="w-32 h-32 rounded-full border-4 border-white shadow-lg" 
              alt={currentUser.name} 
            />
            <button className="absolute bottom-1 right-1 p-2 bg-blue-600 text-white rounded-full border-2 border-white hover:bg-blue-700 transition-colors">
              <Settings className="w-4 h-4" />
            </button>
          </div>
          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl font-bold text-slate-800">{currentUser.name}</h1>
            <p className="text-slate-500 font-medium">{currentUser.email}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-full">
                <Shield className="w-4 h-4 text-blue-500" />
                Usuário Verificado
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-full">
                <MapPin className="w-4 h-4 text-red-500" />
                Brasil
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-600 text-white p-6 rounded-3xl shadow-lg shadow-blue-100 flex flex-col items-center">
          <p className="text-blue-100 text-sm font-medium mb-1 uppercase tracking-wider">Eventos Criados</p>
          <p className="text-4xl font-bold">{myEvents.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 flex flex-col items-center">
          <p className="text-slate-500 text-sm font-medium mb-1 uppercase tracking-wider">Voos Confirmados</p>
          <p className="text-4xl font-bold text-slate-800">{participatingEvents.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 flex flex-col items-center">
          <p className="text-slate-500 text-sm font-medium mb-1 uppercase tracking-wider">Frota de Balões</p>
          <p className="text-4xl font-bold text-slate-800">{myBalloons.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Meus Eventos</h2>
            <Link to="/events" className="text-blue-600 text-sm font-bold">Ver todos</Link>
          </div>
          <div className="space-y-3">
            {myEvents.map(event => (
              <div key={event.id} className="group relative">
                <Link to={`/events/${event.id}`} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all">
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-slate-800 truncate pr-8">{event.title}</p>
                      <p className="text-xs text-slate-500">{new Date(event.date).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300" />
                </Link>
                <button 
                  onClick={(e) => handleDelete(e, event.id)}
                  className="absolute right-12 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                  title="Apagar Evento"
                >
                  {deletingId === event.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                </button>
              </div>
            ))}
            {myEvents.length === 0 && (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-sm text-slate-500">Você ainda não criou eventos.</p>
              </div>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Notificações</h2>
            <button className="text-blue-600 text-sm font-bold">Limpar</button>
          </div>
          <div className="space-y-3">
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4">
              <div className="p-2 bg-white rounded-full shrink-0">
                <Wind className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">Novo balão autorizado!</p>
                <p className="text-xs text-slate-600 mt-1">O balão "Céu Infinito" acaba de ser aprovado para o evento em Boituva.</p>
                <p className="text-[10px] text-slate-400 mt-2">Há 2 horas</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Profile;
