
import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Event, Balloon, User } from '../types';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Share2, 
  ArrowLeft, 
  Wind, 
  FileCheck,
  CheckCircle,
  Users,
  Trash2,
  Info,
  Loader2,
  Edit3
} from 'lucide-react';

interface EventDetailsProps {
  events: Event[];
  balloons: Balloon[];
  currentUser: User;
  onJoin: (id: string) => void;
  onDelete: (id: string) => Promise<boolean>;
}

const EventDetails: React.FC<EventDetailsProps> = ({ events, balloons, currentUser, onJoin, onDelete }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const event = events.find(e => e.id === id);

  if (!event) {
    return (
      <div className="text-center py-20 flex flex-col items-center gap-4">
        <Wind className="w-16 h-16 text-slate-200" />
        <h2 className="text-2xl font-bold text-slate-800">Evento não encontrado</h2>
        <p className="text-slate-500">Este evento pode ter sido removido ou o link está incorreto.</p>
        <Link to="/events" className="text-blue-600 font-bold bg-blue-50 px-6 py-2 rounded-xl hover:bg-blue-100 transition-all">
          Voltar para a lista
        </Link>
      </div>
    );
  }

  const isOrganizer = event.organizerId === currentUser.id;
  const isParticipating = event.participants?.includes(currentUser.id) || false;
  const eventBalloons = balloons.filter(b => event.balloons?.includes(b.id));

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: event.description,
        url: window.location.href,
      }).catch(err => console.log('Erro ao compartilhar', err));
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copiado para a área de transferência!');
    }
  };

  const handleEdit = () => {
    navigate('/create-event', { state: { event } });
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isDeleting) return;
    
    setIsDeleting(true);
    try {
      const wasDeleted = await onDelete(event.id);
      if (wasDeleted) {
        navigate('/events', { replace: true });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium transition-colors">
          <ArrowLeft className="w-5 h-5" />
          Voltar
        </button>

        {isOrganizer && (
          <div className="flex items-center gap-3">
            <button 
              onClick={handleEdit}
              className="flex items-center gap-2 text-amber-600 hover:text-white hover:bg-amber-600 border border-amber-200 bg-amber-50 px-4 py-2 rounded-xl transition-all font-bold shadow-sm"
            >
              <Edit3 className="w-4 h-4" />
              Editar
            </button>
            <button 
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center gap-2 text-red-600 hover:text-white hover:bg-red-600 border border-red-200 bg-red-50 px-4 py-2 rounded-xl transition-all font-bold shadow-sm disabled:opacity-50"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              {isDeleting ? 'Apagando...' : 'Apagar'}
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="h-72 md:h-96 relative">
          <img 
            src={`https://picsum.photos/seed/${event.id}/1200/800`} 
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent flex items-end p-8">
            <div className="text-white">
              <span className="bg-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-block shadow-lg">
                {event.type}
              </span>
              <h1 className="text-3xl md:text-5xl font-bold drop-shadow-md">{event.title}</h1>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-500" />
                Sobre o Evento
              </h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line text-lg">{event.description}</p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Wind className="w-5 h-5 text-blue-500" />
                Balões Confirmados
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {eventBalloons.map(balloon => (
                  <div key={balloon.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-colors">
                    <img src={balloon.imageUrl} alt={balloon.name} className="w-16 h-16 rounded-xl object-cover shadow-sm" />
                    <div>
                      <p className="font-bold text-slate-800">{balloon.name}</p>
                      <p className="text-xs text-slate-500 uppercase font-semibold">{balloon.type}</p>
                    </div>
                  </div>
                ))}
                {eventBalloons.length === 0 && (
                  <p className="text-slate-400 text-sm italic py-4 bg-slate-50 px-6 rounded-2xl border border-dashed border-slate-200 w-full">Nenhum balão detalhado registrado ainda.</p>
                )}
              </div>
            </section>

            <section className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-4">Informações Importantes</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Data</p>
                    <p className="text-base font-semibold text-slate-800">{new Date(event.date).toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Horário</p>
                    <p className="text-base font-semibold text-slate-800">{event.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    <MapPin className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Local</p>
                    <p className="text-base font-semibold text-slate-800 truncate max-w-[200px]">{event.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    <FileCheck className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Autorização</p>
                    <p className="text-base font-semibold text-green-600">Verificada</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 sticky top-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex -space-x-2">
                  {[1,2,3,4].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/150?u=${i + 15}`} className="w-9 h-9 rounded-full border-2 border-white shadow-sm" alt="" />
                  ))}
                  <div className="w-9 h-9 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-600 shadow-sm">
                    +{event.participants?.length || 0}
                  </div>
                </div>
                <span className="text-sm text-slate-500 font-bold">Interessados</span>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={() => onJoin(event.id)}
                  className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg ${
                    isParticipating 
                      ? 'bg-slate-200 text-slate-700 hover:bg-red-100 hover:text-red-700 shadow-none' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
                  }`}
                >
                  {isParticipating ? <CheckCircle className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                  {isParticipating ? 'Presença Confirmada' : 'Tenho Interesse'}
                </button>
                <button 
                  onClick={handleShare}
                  className="w-full py-4 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                >
                  <Share2 className="w-5 h-5" />
                  Compartilhar
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Organizador</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                    {event.organizer.charAt(0)}
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-800 truncate">{event.organizer}</p>
                    <button className="text-xs text-blue-600 font-bold hover:underline">Ver perfil completo</button>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
