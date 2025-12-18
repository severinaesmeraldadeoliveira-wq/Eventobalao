
import React, { useState } from 'react';
import { Balloon, BalloonType, BalloonStatus, User } from '../types';
import { Wind, Plus, Trash2, Edit3, X, Loader2 } from 'lucide-react';

interface BalloonManagementProps {
  balloons: Balloon[];
  onAdd: (balloon: any) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  currentUser: User;
}

const BalloonManagement: React.FC<BalloonManagementProps> = ({ balloons, onAdd, onDelete, currentUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const userBalloons = balloons.filter(b => b.ownerId === currentUser.id);

  const [formData, setFormData] = useState({
    name: '',
    type: BalloonType.HOT_AIR,
    responsible: currentUser.name,
    description: '',
    capacity: 2,
    imageUrl: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    const newBalloon = {
      ...formData,
      status: BalloonStatus.ACTIVE,
      ownerId: currentUser.id,
      imageUrl: formData.imageUrl || `https://picsum.photos/seed/${Math.random()}/800/600`
    };

    try {
      const success = await onAdd(newBalloon);
      if (success) {
        setIsModalOpen(false);
        setFormData({
          name: '',
          type: BalloonType.HOT_AIR,
          responsible: currentUser.name,
          description: '',
          capacity: 2,
          imageUrl: ''
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Gestão de Balões</h1>
          <p className="text-slate-500">Cadastre seus equipamentos e gerencie sua frota.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
        >
          <Plus className="w-5 h-5" />
          Novo Balão
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userBalloons.map(balloon => (
          <div key={balloon.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm group">
            <div className="h-48 relative overflow-hidden">
              <img src={balloon.imageUrl} alt={balloon.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-4 right-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  balloon.status === BalloonStatus.ACTIVE ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {balloon.status}
                </span>
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase mb-2">
                <Wind className="w-3.5 h-3.5" />
                {balloon.type}
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{balloon.name}</h3>
              <p className="text-slate-500 text-sm line-clamp-2 mb-4">{balloon.description}</p>
              
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Capacidade</p>
                    <p className="text-sm font-bold text-slate-700">{balloon.capacity || 0} Pessoas</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                    <Edit3 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => onDelete(balloon.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {userBalloons.length === 0 && (
          <div className="md:col-span-3 text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <Wind className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-800">Você não tem balões cadastrados</h3>
            <p className="text-slate-500">Cadastre seu primeiro balão para participar de eventos.</p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="mt-6 text-blue-600 font-bold hover:underline"
            >
              Começar agora
            </button>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">Cadastrar Balão</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Nome do Balão</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ex: Gigante de Algodão"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Tipo</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.type}
                    onChange={e => setFormData(prev => ({ ...prev, type: e.target.value as BalloonType }))}
                  >
                    <option value={BalloonType.HOT_AIR}>Ar Quente</option>
                    <option value={BalloonType.DECORATIVE}>Decorativo</option>
                    <option value={BalloonType.ECOLOGICAL}>Ecológico</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Capacidade</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.capacity}
                    onChange={e => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) }))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Responsável Técnico</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.responsible}
                  onChange={e => setFormData(prev => ({ ...prev, responsible: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Descrição</label>
                <textarea 
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Fale sobre as especificações e história do balão..."
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                ></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-colors flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Salvar Balão'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BalloonManagement;
