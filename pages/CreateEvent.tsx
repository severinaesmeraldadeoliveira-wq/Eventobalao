
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Balloon, Event, User } from '../types';
import { enhanceEventDescription } from '../geminiService';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Type, 
  Wind, 
  Sparkles,
  ArrowLeft,
  Loader2,
  Check
} from 'lucide-react';

interface CreateEventProps {
  onAdd: (event: any) => Promise<boolean>;
  onUpdate: (id: string, event: any) => Promise<boolean>;
  balloons: Balloon[];
  currentUser: User;
}

const CreateEvent: React.FC<CreateEventProps> = ({ onAdd, onUpdate, balloons, currentUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const editEvent = location.state?.event as Event | undefined;

  const [loadingAI, setLoadingAI] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    address: '',
    date: '',
    time: '',
    description: '',
    type: 'Festival',
    selectedBalloons: [] as string[]
  });

  useEffect(() => {
    if (editEvent) {
      setFormData({
        title: editEvent.title,
        address: editEvent.address,
        date: editEvent.date,
        time: editEvent.time,
        description: editEvent.description,
        type: editEvent.type,
        selectedBalloons: editEvent.balloons || []
      });
    }
  }, [editEvent]);

  const handleAIImprove = async () => {
    if (!formData.title || !formData.address) {
      alert("Preencha o título e endereço para que a IA possa ajudar!");
      return;
    }
    setLoadingAI(true);
    const enhanced = await enhanceEventDescription(formData.title, formData.address);
    setFormData(prev => ({ ...prev, description: enhanced }));
    setLoadingAI(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const payload = {
      title: formData.title,
      address: formData.address,
      date: formData.date,
      time: formData.time,
      description: formData.description,
      organizer: currentUser.name,
      organizerId: currentUser.id,
      balloons: formData.selectedBalloons,
      participants: editEvent?.participants || [],
      lat: editEvent?.lat || -23.5505,
      lng: editEvent?.lng || -46.6333,
      type: formData.type
    };

    try {
      let success = false;
      if (editEvent) {
        success = await onUpdate(editEvent.id, payload);
      } else {
        success = await onAdd(payload);
      }
      
      if (success) {
        navigate(editEvent ? `/events/${editEvent.id}` : '/events', { replace: true });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleBalloon = (id: string) => {
    setFormData(prev => ({
      ...prev,
      selectedBalloons: prev.selectedBalloons.includes(id)
        ? prev.selectedBalloons.filter(bId => bId !== id)
        : [...prev.selectedBalloons, id]
    }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-800">{editEvent ? 'Editar Evento' : 'Criar Novo Evento'}</h1>
          <p className="text-slate-500">{editEvent ? 'Atualize as informações do seu festival.' : 'Preencha os detalhes para lançar seu evento.'}</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Título do Evento</label>
              <div className="relative">
                <Type className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ex: 2º Encontro de Balonistas de Atibaia"
                  value={formData.title}
                  onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Data</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="date"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.date}
                    onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Horário</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <input
                    required
                    type="time"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.time}
                    onChange={e => setFormData(prev => ({ ...prev, time: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Endereço Completo</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Rua, Cidade, Estado..."
                  value={formData.address}
                  onChange={e => setFormData(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-slate-700">Descrição</label>
                <button
                  type="button"
                  onClick={handleAIImprove}
                  disabled={loadingAI}
                  className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1.5 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                >
                  {loadingAI ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  Melhorar com IA
                </button>
              </div>
              <textarea
                required
                rows={4}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Descreva as atividades, requisitos e o que esperar..."
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Wind className="w-5 h-5 text-blue-600" />
            Vincular Balões
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {balloons.map(balloon => (
              <button
                key={balloon.id}
                type="button"
                onClick={() => toggleBalloon(balloon.id)}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                  formData.selectedBalloons.includes(balloon.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-100 bg-slate-50 hover:border-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded flex items-center justify-center border ${
                  formData.selectedBalloons.includes(balloon.id) ? 'bg-blue-600 border-blue-600' : 'bg-white border-slate-300'
                }`}>
                  {formData.selectedBalloons.includes(balloon.id) && <Check className="w-4 h-4 text-white" />}
                </div>
                <div className="text-left overflow-hidden">
                  <p className="text-sm font-bold text-slate-800 truncate">{balloon.name}</p>
                  <p className="text-[10px] text-slate-500">{balloon.responsible}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : editEvent ? 'Salvar Alterações' : 'Publicar Evento'}
        </button>
      </form>
    </div>
  );
};

export default CreateEvent;
