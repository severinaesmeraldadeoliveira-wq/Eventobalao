
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Event, User } from '../types';
import { Search, Calendar, MapPin, Filter, Map as MapIcon, LayoutGrid, Globe, Trash2, Loader2 } from 'lucide-react';

interface EventListProps {
  events: Event[];
  currentUser: User;
  onDeleteEvent: (id: string) => Promise<boolean>;
}

const EventList: React.FC<EventListProps> = ({ events, currentUser, onDeleteEvent }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('Todos');
  const [filterCity, setFilterCity] = useState('Todas');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const getCity = (address: string) => {
    const parts = address.split(',');
    if (parts.length > 1) {
      const cityPart = parts[parts.length - 1].split('-')[0].trim();
      return cityPart;
    }
    return 'Outros';
  };

  const types = ['Todos', ...Array.from(new Set(events.map(e => e.type)))];
  const cities = ['Todas', ...Array.from(new Set(events.map(e => getCity(e.address))))];

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const eventCity = getCity(event.address);
      const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          event.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'Todos' || event.type === filterType;
      const matchesCity = filterCity === 'Todas' || eventCity === filterCity;
      
      return matchesSearch && matchesType && matchesCity;
    });
  }, [events, searchTerm, filterType, filterCity]);

  const handleDelete = async (e: React.MouseEvent, eventId: string) => {
    e.preventDefault();
    e.stopPropagation(); // CRÍTICO: Evita abrir os detalhes do evento
    if (deletingId) return;

    setDeletingId(eventId);
    try {
      await onDeleteEvent(eventId);
    } finally {
      setDeletingId(null);
    }
  };

  const handleCardClick = (eventId: string) => {
    navigate(`/events/${eventId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Eventos de Balonismo</h1>
          <p className="text-slate-500">Explore e participe de festivais próximos.</p>
        </div>

        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button 
            onClick={() => setViewMode('grid')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600'}`}
          >
            <LayoutGrid className="w-4 h-4" />
            Grade
          </button>
          <button 
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600'}`}
          >
            <MapIcon className="w-4 h-4" />
            Mapa
          </button>
        </div>
      </div>

      <div className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar por título ou endereço..."
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
            <div className="flex items-center gap-2 text-slate-400 shrink-0">
              <Filter className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Tipo:</span>
            </div>
            {types.map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  filterType === type 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
            <div className="flex items-center gap-2 text-slate-400 shrink-0">
              <Globe className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Cidade:</span>
            </div>
            {cities.map(city => (
              <button
                key={city}
                onClick={() => setFilterCity(city)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  filterCity === city 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {filteredEvents.map(event => {
            const isOwner = event.organizerId === currentUser.id;
            const isDeleting = deletingId === event.id;
            return (
              <div 
                key={event.id}
                onClick={() => handleCardClick(event.id)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all group flex flex-col h-full relative cursor-pointer"
              >
                <div className="h-48 bg-slate-100 relative overflow-hidden shrink-0">
                  <img 
                    src={`https://picsum.photos/seed/${event.id}/800/600`} 
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <div className="bg-white/90 backdrop-blur px-2.5 py-1 rounded-lg text-[10px] font-black text-blue-600 uppercase shadow-sm">
                      {event.type}
                    </div>
                  </div>
                  
                  {isOwner && (
                    <button 
                      onClick={(e) => handleDelete(e, event.id)}
                      disabled={isDeleting}
                      className="absolute top-3 right-3 z-30 p-2 bg-white text-red-600 rounded-lg opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 hover:text-white shadow-md border border-red-100 disabled:opacity-50"
                      title="Apagar Evento"
                    >
                      {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  )}

                  <div className="absolute bottom-3 right-3 bg-slate-900/60 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold text-white shadow-sm border border-white/20">
                    {event.participants?.length || 0} Participantes
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(event.date).toLocaleDateString('pt-BR')}
                  </div>
                  <h3 className="font-bold text-slate-800 text-xl mb-3 line-clamp-1 group-hover:text-blue-600 transition-colors">{event.title}</h3>
                  <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed flex-1">{event.description}</p>
                  <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-500 text-sm overflow-hidden">
                      <MapPin className="w-4 h-4 text-red-400 shrink-0" />
                      <span className="truncate">{event.address}</span>
                    </div>
                    <span className="text-blue-600 font-bold group-hover:translate-x-1 transition-transform ml-2">→</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="h-[600px] bg-slate-200 rounded-3xl overflow-hidden border-4 border-white shadow-xl relative animate-in fade-in duration-500">
          <iframe
            width="100%"
            height="100%"
            frameBorder="0"
            scrolling="no"
            marginHeight={0}
            marginWidth={0}
            src={`https://maps.google.com/maps?q=-23.5505,-46.6333&z=10&output=embed`}
            title="Mapa de Eventos"
          ></iframe>
          <div className="absolute top-4 left-4 bg-white p-4 rounded-xl shadow-lg border border-slate-200 max-w-xs">
            <h4 className="font-bold text-slate-800 mb-2">Eventos Próximos</h4>
            <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
              {filteredEvents.map(e => (
                <div 
                  key={e.id} 
                  onClick={() => handleCardClick(e.id)}
                  className="block cursor-pointer text-sm p-3 bg-slate-50 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                >
                  <p className="font-bold text-slate-700 leading-tight">{e.title}</p>
                  <p className="text-[10px] text-slate-400 mt-1 truncate">{e.address}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {filteredEvents.length === 0 && (
        <div className="text-center py-24 bg-white rounded-3xl border border-slate-200 border-dashed">
          <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800">Nada por aqui...</h3>
          <p className="text-slate-500 mt-2 max-w-xs mx-auto">Não encontramos eventos com esses filtros. Tente mudar a cidade ou o tipo de evento.</p>
          <button 
            onClick={() => {setSearchTerm(''); setFilterType('Todos'); setFilterCity('Todas');}}
            className="mt-6 text-blue-600 font-bold hover:underline"
          >
            Limpar todos os filtros
          </button>
        </div>
      )}
    </div>
  );
};

export default EventList;
