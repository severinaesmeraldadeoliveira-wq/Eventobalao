
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  Balloon, 
  Event, 
  User, 
} from './types';
import { supabase } from './supabase';
import { 
  Plus, 
  Calendar, 
  User as UserIcon, 
  LogOut, 
  Wind, 
} from 'lucide-react';

// Pages
import Dashboard from './pages/Dashboard';
import EventList from './pages/EventList';
import EventDetails from './pages/EventDetails';
import CreateEvent from './pages/CreateEvent';
import BalloonManagement from './pages/BalloonManagement';
import Profile from './pages/Profile';
import Login from './pages/Login';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = useCallback(async (userId: string, authUser?: any) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (data) {
        setCurrentUser(data);
      } else if (authUser) {
        setCurrentUser({
          id: userId,
          name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Usuário',
          email: authUser.email || '',
          avatar: `https://ui-avatars.com/api/?name=${authUser.email}&background=random`
        });
      }
    } catch (err) {
      console.warn("Perfil não encontrado, usando Auth fallback.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchUserProfile(session.user.id, session.user);
      } else {
        setLoading(false);
      }
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchUserProfile(session.user.id, session.user);
      } else {
        setCurrentUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchUserProfile]);

  const fetchData = useCallback(async () => {
    const [eventsRes, balloonsRes] = await Promise.all([
      supabase.from('events').select('*').order('date', { ascending: true }),
      supabase.from('balloons').select('*')
    ]);

    if (eventsRes.data) {
      // Normalização: garante que 'organizerId' exista mesmo se o banco retornar 'organizerid'
      const normalizedEvents = eventsRes.data.map((event: any) => ({
        ...event,
        organizerId: event.organizerId || event.organizerid
      }));
      setEvents(normalizedEvents);
    }
    
    if (balloonsRes.data) setBalloons(balloonsRes.data);
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchData();
    }
  }, [currentUser, fetchData]);

  const addEvent = async (newEventData: any): Promise<boolean> => {
    const { id, ...payload } = newEventData;
    // Tentamos enviar com o nome de coluna que o Supabase espera (camelCase ou snake_case)
    const { data, error } = await supabase.from('events').insert([payload]).select();
    
    if (!error && data) {
      const normalized = { ...data[0], organizerId: data[0].organizerId || data[0].organizerid };
      setEvents(prev => [normalized, ...prev]);
      return true;
    } else {
      console.error("Erro ao salvar:", error);
      alert("Erro ao salvar: " + (error?.message || "Erro de conexão"));
      return false;
    }
  };

  const updateEvent = async (eventId: string, updatedData: any): Promise<boolean> => {
    const { id, ...payload } = updatedData;
    const { data, error } = await supabase
      .from('events')
      .update(payload)
      .eq('id', eventId)
      .select();
    
    if (!error && data) {
      const normalized = { ...data[0], organizerId: data[0].organizerId || data[0].organizerid };
      setEvents(prev => prev.map(e => e.id === eventId ? normalized : e));
      return true;
    } else {
      alert("Erro ao atualizar: " + (error?.message || "Erro de conexão"));
      return false;
    }
  };

  const deleteEvent = useCallback(async (eventId: string): Promise<boolean> => {
    if (!currentUser) return false;

    const eventToDelete = events.find(e => e.id === eventId);
    if (!eventToDelete) return false;

    // Verificação de segurança local antes de chamar o banco
    const ownerId = eventToDelete.organizerId || (eventToDelete as any).organizerid;
    if (ownerId !== currentUser.id) {
      alert("Apenas o organizador pode excluir este evento.");
      return false;
    }

    if (!window.confirm(`Deseja apagar o evento "${eventToDelete.title}" permanentemente?`)) {
      return false;
    }

    try {
      // Tentamos deletar filtrando pelo ID. O RLS do Supabase cuidará da segurança.
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId);

      if (error) {
        // Se der erro de coluna, tentamos uma abordagem mais genérica
        console.error("Erro na exclusão:", error);
        throw error;
      }

      setEvents(currentEvents => currentEvents.filter(e => e.id !== eventId));
      return true;
    } catch (err: any) {
      console.error("Erro ao deletar:", err);
      alert("Falha na exclusão: " + (err.message || "Erro desconhecido. Verifique o console."));
      return false;
    }
  }, [currentUser, events]);

  const addBalloon = async (newBalloonData: any): Promise<boolean> => {
    const { id, ...payload } = newBalloonData;
    const { data, error } = await supabase.from('balloons').insert([payload]).select();
    if (!error && data) {
      setBalloons(prev => [...data, ...prev]);
      return true;
    }
    return false;
  };

  const deleteBalloon = useCallback(async (balloonId: string): Promise<boolean> => {
    if (window.confirm("Remover este balão?")) {
      const { error } = await supabase.from('balloons').delete().eq('id', balloonId);
      if (!error) {
        setBalloons(prev => prev.filter(b => b.id !== balloonId));
        return true;
      }
    }
    return false;
  }, []);

  const toggleParticipation = async (eventId: string) => {
    if (!currentUser) return;
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    const isParticipating = event.participants?.includes(currentUser.id) || false;
    const updatedParticipants = isParticipating 
      ? (event.participants || []).filter(id => id !== currentUser.id)
      : [...(event.participants || []), currentUser.id];

    const { error } = await supabase
      .from('events')
      .update({ participants: updatedParticipants })
      .eq('id', eventId);

    if (!error) {
      setEvents(prev => prev.map(ev => 
        ev.id === eventId ? { ...ev, participants: updatedParticipants } : ev
      ));
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Wind className="w-12 h-12 text-blue-600 animate-bounce" />
          <p className="text-slate-500 font-medium">Sincronizando com a base...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={(uid) => fetchUserProfile(uid)} />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 pb-20 md:pb-0 md:pl-64">
        <Sidebar currentUser={currentUser} onLogout={logout} />
        
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          <Routes>
            <Route path="/" element={<Dashboard events={events} balloons={balloons} currentUser={currentUser} />} />
            <Route path="/events" element={<EventList events={events} currentUser={currentUser} onDeleteEvent={deleteEvent} />} />
            <Route path="/events/:id" element={<EventDetails events={events} balloons={balloons} currentUser={currentUser} onJoin={toggleParticipation} onDelete={deleteEvent} />} />
            <Route path="/create-event" element={<CreateEvent onAdd={addEvent} onUpdate={updateEvent} balloons={balloons} currentUser={currentUser} />} />
            <Route path="/balloons" element={<BalloonManagement balloons={balloons} onAdd={addBalloon} onDelete={deleteBalloon} currentUser={currentUser} />} />
            <Route path="/profile" element={<Profile currentUser={currentUser} events={events} balloons={balloons} onDeleteEvent={deleteEvent} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <MobileNav />
      </div>
    </Router>
  );
};

const Sidebar: React.FC<{ currentUser: User, onLogout: () => void }> = ({ currentUser, onLogout }) => {
  const location = useLocation();
  const navItems = [
    { label: 'Início', icon: <Wind className="w-5 h-5" />, path: '/' },
    { label: 'Eventos', icon: <Calendar className="w-5 h-5" />, path: '/events' },
    { label: 'Meus Balões', icon: <Wind className="w-5 h-5" />, path: '/balloons' },
    { label: 'Perfil', icon: <UserIcon className="w-5 h-5" />, path: '/profile' },
  ];
  return (
    <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 z-50">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="p-2 bg-blue-500 rounded-lg text-white"><Wind className="w-6 h-6" /></div>
          <h1 className="text-xl font-bold text-slate-800">Balão Eventos</h1>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === item.path ? 'bg-blue-50 text-blue-600 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}>
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto p-6 border-t border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <img src={currentUser.avatar || `https://ui-avatars.com/api/?name=${currentUser.name}`} className="w-10 h-10 rounded-full" alt="" />
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-slate-800 truncate">{currentUser.name}</p>
            <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
          </div>
        </div>
        <button onClick={onLogout} className="flex items-center gap-3 w-full px-4 py-2 text-slate-600 hover:text-red-600 transition-colors"><LogOut className="w-5 h-5" />Sair</button>
      </div>
    </aside>
  );
};

const MobileNav: React.FC = () => {
  const location = useLocation();
  const navItems = [
    { label: 'Início', icon: <Wind className="w-6 h-6" />, path: '/' },
    { label: 'Eventos', icon: <Calendar className="w-6 h-6" />, path: '/events' },
    { label: 'Criar', icon: <Plus className="w-6 h-6" />, path: '/create-event', primary: true },
    { label: 'Balões', icon: <Wind className="w-6 h-6" />, path: '/balloons' },
    { label: 'Perfil', icon: <UserIcon className="w-6 h-6" />, path: '/profile' },
  ];
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-2 flex justify-around items-center z-50">
      {navItems.map((item) => (
        <Link key={item.path} to={item.path} className={`flex flex-col items-center p-2 rounded-lg ${item.primary ? 'bg-blue-600 text-white -mt-8 shadow-lg shadow-blue-200' : location.pathname === item.path ? 'text-blue-600' : 'text-slate-500'}`}>
          {item.icon}{!item.primary && <span className="text-[10px] mt-1">{item.label}</span>}
        </Link>
      ))}
    </nav>
  );
};

export default App;
