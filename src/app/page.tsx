'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { SERVICE_CATALOG, ServiceTemplate } from '@/lib/catalog';
import {
  Plus,
  Bell,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  LogOut,
  Users,
  X,
  Search,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  PauseCircle,
  PlayCircle,
  Pencil,
  CalendarPlus,
} from 'lucide-react';

interface Subscription {
  id: string;
  user_id: string;
  name: string;
  category: string;
  amount: number;
  currency: string;
  billing_cycle: 'weekly' | 'monthly' | 'yearly';
  next_billing_date: string;
  is_trial: boolean;
  status: 'active' | 'paused' | 'cancelled';
  usage_rating: 'high' | 'low' | 'unused';
  member_name: string;
  account_note: string | null;
  cancel_url: string | null;
  cancel_steps: string[] | null;
}


    
    

export default function KludnyUcetApp() {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [filterMember, setFilterMember] = useState<string>('Všetci');
  const [filterStatus, setFilterStatus] = useState<'active' | 'all'>('active');

  // Modály a stav úpravy
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [selectedCancelSub, setSelectedCancelSub] = useState<Subscription | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');

  // Formulár pridania / úpravy
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Streaming');
  const [formAmount, setFormAmount] = useState('');
  const [formCycle, setFormCycle] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [formNextDate, setFormNextDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [formIsTrial, setFormIsTrial] = useState(false);
  const [formMember, setFormMember] = useState('Ja');
  const [formNote, setFormNote] = useState('');
  const [formCancelUrl, setFormCancelUrl] = useState('');
  const [formCancelSteps, setFormCancelSteps] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (category: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchSubscriptions();
    } else {
      setSubs([]);
    }
  }, [user]);

    const getNextFutureDate = (dateStr: string, cycle: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [y, m, d] = dateStr.split('-').map(Number);
    const next = new Date(y, m - 1, d);
    next.setHours(0, 0, 0, 0);

    while (next < today) {
      if (cycle === 'yearly') {
        next.setFullYear(next.getFullYear() + 1);
      } else if (cycle === 'weekly') {
        next.setDate(next.getDate() + 7);
      } else {
        next.setMonth(next.getMonth() + 1);
      }
    }

    const yyyy = next.getFullYear();
    const mm = String(next.getMonth() + 1).padStart(2, '0');
    const dd = String(next.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const fetchSubscriptions = async () => {
    setLoadingSubs(true);
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .order('next_billing_date', { ascending: true });

    if (!error && data) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const updatedSubs = await Promise.all(
        (data as Subscription[]).map(async (sub) => {
          if (sub.status === 'active' && sub.next_billing_date) {
            const [y, m, d] = sub.next_billing_date.split('-').map(Number);
            const currentBilling = new Date(y, m - 1, d);
            currentBilling.setHours(0, 0, 0, 0);

            if (currentBilling < today) {
              const newDate = getNextFutureDate(sub.next_billing_date, sub.billing_cycle);
              const nextTrialState = sub.is_trial ? false : sub.is_trial;

              await supabase
                .from('subscriptions')
                .update({
                  next_billing_date: newDate,
                  is_trial: nextTrialState,
                })
                .eq('id', sub.id);

              return {
                ...sub,
                next_billing_date: newDate,
                is_trial: nextTrialState,
              };
            }
          }
          return sub;
        })
      );

      updatedSubs.sort((a, b) => a.next_billing_date.localeCompare(b.next_billing_date));
      setSubs(updatedSubs);
    }
    setLoadingSubs(false);
  };
  

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setAuthError(err.message || 'Nastala chyba pri prihlásení.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

    const selectTemplate = (tpl: ServiceTemplate) => {
    setFormName(tpl.name);
    setFormCategory(tpl.category);
    setFormAmount(tpl.defaultAmount.toString());
    if (tpl.defaultCycle) setFormCycle(tpl.defaultCycle);
    setFormCancelUrl(tpl.cancelUrl);
    setFormCancelSteps(tpl.cancelSteps);
  };


  const resetForm = () => {
    setEditingSubId(null);
    setFormName('');
    setFormCategory('Streaming');
    setFormAmount('');
    setFormCycle('monthly');
    const d = new Date();
    d.setDate(d.getDate() + 14);
    setFormNextDate(d.toISOString().split('T')[0]);
    setFormIsTrial(false);
    setFormMember('Ja');
    setFormNote('');
    setFormCancelUrl('');
    setFormCancelSteps([]);
    setCatalogSearch('');
  };

  const openEditModal = (sub: Subscription) => {
    setEditingSubId(sub.id);
    setFormName(sub.name);
    setFormCategory(sub.category || 'Streaming');
    setFormAmount(String(sub.amount));
    setFormCycle(sub.billing_cycle);
    setFormNextDate(sub.next_billing_date);
    setFormIsTrial(sub.is_trial);
    setFormMember(sub.member_name || 'Ja');
    setFormNote(sub.account_note || '');
    setFormCancelUrl(sub.cancel_url || '');
    setFormCancelSteps(sub.cancel_steps || []);
    setCatalogSearch('');
    setShowAddModal(true);
  };

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formName || !formAmount) return;

    setSaving(true);

    const payload = {
      name: formName.trim(),
      category: formCategory,
      amount: parseFloat(formAmount.replace(',', '.')),
      currency: 'EUR',
      billing_cycle: formCycle,
      next_billing_date: formNextDate,
      is_trial: formIsTrial,
      member_name: formMember.trim() || 'Ja',
      account_note: formNote.trim() || null,
      cancel_url: formCancelUrl.trim() || null,
      cancel_steps: formCancelSteps.length > 0 ? formCancelSteps : null,
    };

    const { error } = editingSubId
      ? await supabase.from('subscriptions').update(payload).eq('id', editingSubId)
      : await supabase.from('subscriptions').insert({
          ...payload,
          user_id: user.id,
          status: 'active',
          usage_rating: 'high',
        });

    setSaving(false);
    if (error) {
      alert('CHYBA: ' + error.message + ' | ' + (error.details || ''));
    } else {
      resetForm();
      setShowAddModal(false);
      fetchSubscriptions();
    }
  };

  const updateUsage = async (id: string, rating: 'high' | 'low' | 'unused') => {
    setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, usage_rating: rating } : s)));
    await supabase.from('subscriptions').update({ usage_rating: rating }).eq('id', id);
  };

  const updateStatus = async (id: string, status: 'active' | 'paused' | 'cancelled') => {
    setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    await supabase.from('subscriptions').update({ status }).eq('id', id);
    if (selectedCancelSub?.id === id) {
      setSelectedCancelSub(null);
    }
  };

  const deleteSubscription = async (id: string) => {
    setSubs((prev) => prev.filter((s) => s.id !== id));
    await supabase.from('subscriptions').delete().eq('id', id);
  };

  const getDaysUntil = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr + 'T00:00:00');
    return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getGoogleCalendarUrl = (sub: Subscription) => {
    const reminderDate = new Date(sub.next_billing_date + 'T09:00:00');
    reminderDate.setDate(reminderDate.getDate() - 1);
    const yyyy = reminderDate.getFullYear();
    const mm = String(reminderDate.getMonth() + 1).padStart(2, '0');
    const dd = String(reminderDate.getDate()).padStart(2, '0');
    const dateToken = `${yyyy}${mm}${dd}`;

    const title = encodeURIComponent(
      sub.is_trial
        ? `⚠️ Zrušiť Trial: ${sub.name} (${Number(sub.amount).toFixed(2)} €)`
        : `💳 Platba predplatného: ${sub.name} (${Number(sub.amount).toFixed(2)} €)`
    );
    const details = encodeURIComponent(
      `Služba: ${sub.name}\nSuma: ${Number(sub.amount).toFixed(2)} €\nDátum strhnutia: ${
        sub.next_billing_date
      }\nČlen: ${sub.member_name}\n${sub.cancel_url ? `Odkaz na zrušenie: ${sub.cancel_url}` : ''}`
    );

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dateToken}T090000/${dateToken}T093000&details=${details}`;
  };

  const members = useMemo(() => {
    const set = new Set<string>(['Všetci']);
    subs.forEach((s) => {
      if (s.member_name) set.add(s.member_name);
    });
    return Array.from(set);
  }, [subs]);

  const filteredSubs = useMemo(() => {
    return subs.filter((s) => {
      if (filterStatus === 'active' && s.status !== 'active') return false;
      if (filterMember !== 'Všetci' && s.member_name !== filterMember) return false;
      return true;
    });
  }, [subs, filterMember, filterStatus]);

  const urgentSubs = useMemo(() => {
    return subs.filter((s) => {
      if (s.status !== 'active') return false;
      const days = getDaysUntil(s.next_billing_date);
      return days <= 3 || (s.is_trial && days <= 7);
    });
  }, [subs]);

  const stats = useMemo(() => {
    let monthlyTotal = 0;
    let potentialSavings = 0;

    subs
      .filter((s) => s.status === 'active')
      .forEach((s) => {
        const amt = Number(s.amount) || 0;
        let monthlyEq = amt;
        if (s.billing_cycle === 'yearly') monthlyEq = amt / 12;
        if (s.billing_cycle === 'weekly') monthlyEq = amt * 4.33;

        monthlyTotal += monthlyEq;
        if (s.usage_rating === 'unused' || s.usage_rating === 'low') {
          potentialSavings += monthlyEq;
        }
      });

    return {
      monthly: monthlyTotal,
      yearly: monthlyTotal * 12,
      savingsYearly: potentialSavings * 12,
    };
  }, [subs]);

  

    const filteredCatalog = useMemo(() => {
    if (!catalogSearch.trim()) return SERVICE_CATALOG;
    return SERVICE_CATALOG.filter(
      (item) =>
        item.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(catalogSearch.toLowerCase())
    );
  }, [catalogSearch]);


  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Načítavam Kľudný Účet...
      </div>
    );
  }

  // PRIHLASOVACIA OBRAZOVKA
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col justify-center px-5 py-10 max-w-md mx-auto">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Kľudný Účet</h1>
          <p className="text-zinc-400 text-sm mt-2">
            Zastav tiché odčerpávanie peňazí. Sleduj predplatné, skúšobné verzie a ruš ich jedným klikom.
          </p>
        </div>

        <form onSubmit={handleAuth} className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                !isSignUp ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              Prihlásenie
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
                isSignUp ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              Nový účet
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tvoj@email.sk"
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Heslo (min. 6 znakov)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={authSubmitting}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition disabled:opacity-50"
          >
            {authSubmitting
              ? 'Pracujem...'
              : isSignUp
              ? 'Vytvoriť účet a začať'
              : 'Prihlásiť sa'}
          </button>
        </form>
      </div>
    );
  }

  // HLAVNÝ DASHBOARD APLIKÁCIE
  return (
    <div className="min-h-screen pb-24 max-w-lg mx-auto px-4 pt-5">
            {/* Hlavička */}
      <header className="flex items-center justify-between mb-5">
        <style>{`
          @keyframes kludnyShimmer {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          .kludny-title-anim {
            background: linear-gradient(90deg, #ffffff 0%, #34d399 35%, #a7f3d0 50%, #10b981 65%, #ffffff 100%);
            background-size: 220% auto;
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
            animation: kludnyShimmer 4.5s ease-in-out infinite;
          }
        `}</style>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <ShieldCheck className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl sm:text-2xl tracking-tight leading-tight kludny-title-anim">
              Kľudný Účet
            </h1>
            <p className="text-[11px] text-zinc-400 truncate max-w-[185px]">{user.email}</p>
          </div>
        </div>
        

        <button
          onClick={handleLogout}
          title="Odhlásiť sa"
          className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </header>

      {/* Varovný banner pre blížiace sa platby / trial */}
      {urgentSubs.length > 0 && (
        <section className="mb-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Pozor: Blíži sa platba alebo koniec trialu ({urgentSubs.length})
          </div>
          <div className="space-y-2">
            {urgentSubs.map((u) => {
              const d = getDaysUntil(u.next_billing_date);
              return (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-2 bg-zinc-950/70 px-3 py-2 rounded-xl border border-amber-500/20 text-xs"
                >
                  <div>
                    <span className="font-semibold text-white">{u.name}</span>
                    <span className="text-amber-300 ml-1.5">
                      {d < 0
                        ? '(po termíne)'
                        : d === 0
                        ? '(DNES!)'
                        : `(o ${d} ${d === 1 ? 'deň' : d <= 4 ? 'dni' : 'dní'})`}
                    </span>
                    <div className="text-[11px] text-zinc-400">
                      {Number(u.amount).toFixed(2)} € • {u.next_billing_date}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={getGoogleCalendarUrl(u)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Pridať pripomienku do Google Kalendára"
                      className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => setSelectedCancelSub(u)}
                      className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30 font-semibold text-[11px]"
                    >
                      Zrušiť
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Prehľadová karta */}
      <section className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950/30 border border-zinc-800 rounded-2xl p-5 mb-5">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Mesačné predplatné</p>
            <div className="text-3xl font-extrabold text-white mt-1">
              {stats.monthly.toFixed(2)} €
              <span className="text-xs font-normal text-zinc-400 ml-1.5">/ mes.</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-zinc-400">Ročne spolu</p>
            <p className="text-base font-bold text-zinc-200 mt-0.5">{stats.yearly.toFixed(2)} €</p>
          </div>
        </div>
        {/* Farebný rozklad rozpočtu podľa kategórií */}
        {(() => {
          const activeFiltered = filteredSubs.filter((s) => s.status !== 'cancelled');
          if (activeFiltered.length === 0) return null;

          const barColors: Record<string, { bar: string; icon: string }> = {
            Streaming: { bar: 'bg-purple-500', icon: '🎬' },
            Hudba: { bar: 'bg-pink-500', icon: '🎵' },
            'Mobil a internet': { bar: 'bg-sky-500', icon: '📱' },
            'Bývanie a energie': { bar: 'bg-emerald-500', icon: '🏠' },
            Poistenie: { bar: 'bg-blue-500', icon: '🛡️' },
            'Softvér a AI': { bar: 'bg-cyan-500', icon: '🤖' },
            'Hry a zábava': { bar: 'bg-indigo-500', icon: '🎮' },
            'Doprava a auto': { bar: 'bg-orange-500', icon: '🚗' },
            'Fitness a zdravie': { bar: 'bg-rose-500', icon: '💪' },
            'Banka a financie': { bar: 'bg-amber-500', icon: '🏦' },
            Vzdelávanie: { bar: 'bg-teal-500', icon: '📚' },
            Cloud: { bar: 'bg-blue-400', icon: '☁️' },
          };

          const grouped = activeFiltered.reduce<Record<string, number>>((acc, item) => {
            const cat = item.category || 'Iné';
            const monthly =
              item.billing_cycle === 'yearly'
                ? item.amount / 12
                : item.billing_cycle === 'weekly'
                ? (item.amount * 52) / 12
                : item.amount;
            acc[cat] = (acc[cat] || 0) + monthly;
            return acc;
          }, {});

          const sorted = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
          const total = sorted.reduce((sum, [, val]) => sum + val, 0);
          if (total <= 0) return null;

          return (
            <div className="mt-4 pt-3.5 border-t border-zinc-800/80 space-y-2.5">
              {/* Viacfarebný pruh */}
              <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden flex gap-0.5">
                {sorted.map(([cat, val]) => {
                  const pct = (val / total) * 100;
                  const color = barColors[cat]?.bar || 'bg-zinc-500';
                  return (
                    <div
                      key={cat}
                      style={{ width: `${pct}%` }}
                      className={`${color} h-full transition-all duration-300`}
                      title={`${cat}: ${val.toFixed(2)} € (${pct.toFixed(0)} %)`}
                    />
                  );
                })}
              </div>

              {/* Prehľadová legenda */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {sorted.map(([cat, val]) => {
                  const pct = Math.round((val / total) * 100);
                  const style = barColors[cat] || { bar: 'bg-zinc-500', icon: '📦' };
                  return (
                    <div
                      key={cat}
                      className="flex items-center gap-1.5 text-[11px] bg-zinc-950/70 border border-zinc-800/90 px-2 py-1 rounded-lg"
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${style.bar}`} />
                      <span className="text-zinc-300 font-medium">
                        {style.icon} {cat}
                      </span>
                      <span className="text-zinc-400 font-semibold">
                        {val.toFixed(2)} € ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
        
        {stats.savingsYearly > 0 && (
          <div className="mt-4 pt-3.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
            <span className="text-amber-400 flex items-center gap-1.5 font-medium">
              <Sparkles className="w-4 h-4 shrink-0" />
              Môžeš ušetriť na málo využívaných:
            </span>
            <span className="font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
              +{stats.savingsYearly.toFixed(0)} € / rok
            </span>
          </div>
        )}
      </section>

      {/* Filtre domácnosti a stavu */}
      <div className="flex items-center justify-between gap-2 mb-4 overflow-x-auto pb-1">
        <div className="flex items-center gap-1.5">
          {members.map((m) => (
            <button
              key={m}
              onClick={() => setFilterMember(m)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition flex items-center gap-1 ${
                filterMember === m
                  ? 'bg-emerald-500 text-zinc-950 font-semibold'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
              }`}
            >
              {m === 'Všetci' && <Users className="w-3 h-3" />}
              {m}
            </button>
          ))}
        </div>

        <button
          onClick={() => setFilterStatus(filterStatus === 'active' ? 'all' : 'active')}
          className="px-3 py-1.5 rounded-xl text-xs bg-zinc-900 border border-zinc-800 text-zinc-300 whitespace-nowrap"
        >
          {filterStatus === 'active' ? 'Len aktívne' : 'Všetky (aj zrušené)'}
        </button>
      </div>
      {/* Výplatný radar - najbližších 7 dní */}
      {(() => {
        const upcoming7Days = filteredSubs.filter((sub) => {
          if (sub.status !== 'active') return false;
          const days = getDaysUntil(sub.next_billing_date);
          return days >= 0 && days <= 7;
        });

        if (upcoming7Days.length === 0) return null;

        const upcomingTotal = upcoming7Days.reduce((sum, sub) => sum + sub.amount, 0);

        return (
          <div className="mb-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">⚡</span>
                <div>
                  <p className="text-xs font-bold text-amber-300">
                    Najbližších 7 dní odíde ({upcoming7Days.length}{' '}
                    {upcoming7Days.length === 1
                      ? 'platba'
                      : upcoming7Days.length < 5
                      ? 'platby'
                      : 'platieb'})
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5 truncate max-w-[210px]">
                    {upcoming7Days.map((s) => s.name).join(', ')}
                  </p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-amber-400">
                {upcomingTotal.toFixed(2)} €
              </span>
            </div>
          </div>
        );
      })()}

      
            {/* Zoznam predplatných */}
      {loadingSubs ? (
        <div className="text-center py-12 text-zinc-500 text-sm">Načítavam predplatné...</div>
      ) : subs.length === 0 ? (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mb-2.5">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="text-white font-bold text-base">Vitaj v Kľudnom Účte 👋</h3>
            <p className="text-zinc-400 text-xs mt-1 max-w-sm mx-auto">
              Maj všetky trvalé príkazy, inkasá a predplatné na jednom mieste — bez prekvapení na výpise z účtu.
            </p>
          </div>

          {/* Prečo používať Kľudný Účet */}
          <div className="space-y-2 pt-1">
            <div className="flex items-start gap-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-3">
              <span className="text-base leading-none mt-0.5">💸</span>
              <div>
                <p className="text-xs font-semibold text-zinc-200">Odhalíš tiché úniky peňazí</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Malé mesačné platby sa nenápadne nazbierajú. Okamžite uvidíš, koľko ťa stoja ročne a čo už nevyužívaš.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-3">
              <span className="text-base leading-none mt-0.5">⏰</span>
              <div>
                <p className="text-xs font-semibold text-zinc-200">Koniec zabudnutým skúšobným verziám</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Jedným ťuknutím si pošleš pripomienku do Google Kalendára skôr, než ti strhnú prvú platbu.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-3">
              <span className="text-base leading-none mt-0.5">🔒</span>
              <div>
                <p className="text-xs font-semibold text-zinc-200">100 % súkromie a autopilot</p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Nepripájaš žiadny bankový účet ani kartu. Dátumy ďalších platieb sa navyše posúvajú automaticky.
                </p>
              </div>
            </div>
          </div>

          {/* 3 rýchle kroky ako začať */}
          <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 mb-2">
              Ako začať v 3 krokoch:
            </p>
            <ol className="space-y-1.5 text-xs text-zinc-300 list-decimal list-inside">
              <li>Pridaj si prvé paušály, energie, Netflix alebo skúšobnú verziu.</li>
              <li>Označ si smajlíkom, ktoré služby reálne využívaš a ktoré stoja za zrušenie.</li>
              <li>Sleduj prehľad kategórií a ušetri desiatky eur ročne.</li>
            </ol>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition"
          >
            <Plus className="w-4 h-4" /> Pridať prvú položku
          </button>
        </div>
      ) : filteredSubs.length === 0 ? (
        <div className="bg-zinc-900/60 border border-dashed border-zinc-800 rounded-2xl p-6 text-center">
          <p className="text-zinc-300 font-semibold text-sm">Žiadne položky pre zvolený filter</p>
          <p className="text-zinc-500 text-xs mt-1">
            Skús prepnúť filter hore na „Všetci“ alebo vypnúť „Len aktívne“.
          </p>
        </div>
      ) : (
      
        <div className="space-y-3">
                    {Object.entries(
            filteredSubs.reduce<Record<string, typeof filteredSubs>>((acc, item) => {
              const cat = item.category || 'Ostatné';
              if (!acc[cat]) acc[cat] = [];
              acc[cat].push(item);
              return acc;
            }, {})
          ).map(([categoryName, items]) => {
            const categoryMonthlyTotal = items.reduce((sum, item) => {
              if (item.status === 'cancelled') return sum;
              if (item.billing_cycle === 'yearly') return sum + item.amount / 12;
            
              if (item.billing_cycle === 'weekly') return sum + (item.amount * 52) / 12;
              return sum + item.amount;
            }, 0);

                                    const categoryStyles: Record<
              string,
              { icon: string; badge: string; text: string; border: string }
            > = {
              Streaming: {
                icon: '🎬',
                badge: 'bg-purple-500/15 border-purple-500/30',
                text: 'text-purple-400',
                border: 'border-l-4 border-l-purple-500',
              },
              Hudba: {
                icon: '🎵',
                badge: 'bg-pink-500/15 border-pink-500/30',
                text: 'text-pink-400',
                border: 'border-l-4 border-l-pink-500',
              },
              'Mobil a internet': {
                icon: '📱',
                badge: 'bg-sky-500/15 border-sky-500/30',
                text: 'text-sky-400',
                border: 'border-l-4 border-l-sky-500',
              },
              'Bývanie a energie': {
                icon: '🏠',
                badge: 'bg-emerald-500/15 border-emerald-500/30',
                text: 'text-emerald-400',
                border: 'border-l-4 border-l-emerald-500',
              },
              'Poistky a financie': {
                icon: '🛡️',
                badge: 'bg-blue-500/15 border-blue-500/30',
                text: 'text-blue-400',
                border: 'border-l-4 border-l-blue-500',
              },
              Poistenie: {
                icon: '🛡️',
                badge: 'bg-blue-500/15 border-blue-500/30',
                text: 'text-blue-400',
                border: 'border-l-4 border-l-blue-500',
              },
              'Banka a financie': {
                icon: '🏦',
                badge: 'bg-amber-500/15 border-amber-500/30',
                text: 'text-amber-400',
                border: 'border-l-4 border-l-amber-500',
              },
              'Cloud a AI': {
                icon: '🤖',
                badge: 'bg-cyan-500/15 border-cyan-500/30',
                text: 'text-cyan-400',
                border: 'border-l-4 border-l-cyan-500',
              },
              'Softvér a AI': {
                icon: '🤖',
                badge: 'bg-cyan-500/15 border-cyan-500/30',
                text: 'text-cyan-400',
                border: 'border-l-4 border-l-cyan-500',
              },
              Cloud: {
                icon: '☁️',
                badge: 'bg-blue-400/15 border-blue-400/30',
                text: 'text-blue-300',
                border: 'border-l-4 border-l-blue-400',
              },
              'Auto a doprava': {
                icon: '🚗',
                badge: 'bg-orange-500/15 border-orange-500/30',
                text: 'text-orange-400',
                border: 'border-l-4 border-l-orange-500',
              },
              'Doprava a auto': {
                icon: '🚗',
                badge: 'bg-orange-500/15 border-orange-500/30',
                text: 'text-orange-400',
                border: 'border-l-4 border-l-orange-500',
              },
              'Rodina a zdravie': {
                icon: '💪',
                badge: 'bg-rose-500/15 border-rose-500/30',
                text: 'text-rose-400',
                border: 'border-l-4 border-l-rose-500',
              },
              'Fitness a zdravie': {
                icon: '💪',
                badge: 'bg-rose-500/15 border-rose-500/30',
                text: 'text-rose-400',
                border: 'border-l-4 border-l-rose-500',
              },
              'Hry a zábava': {
                icon: '🎮',
                badge: 'bg-indigo-500/15 border-indigo-500/30',
                text: 'text-indigo-400',
                border: 'border-l-4 border-l-indigo-500',
              },
              Vzdelávanie: {
                icon: '📚',
                badge: 'bg-teal-500/15 border-teal-500/30',
                text: 'text-teal-400',
                border: 'border-l-4 border-l-teal-500',
              },
            };
          

            const style = categoryStyles[categoryName] || {
              icon: '📦',
              badge: 'bg-zinc-800/80 border-zinc-700',
              text: 'text-zinc-300',
              border: 'border-l-4 border-l-zinc-500',
            };

                        const isCollapsed = !!collapsedCategories[categoryName];

            return (
              <div key={categoryName} className="space-y-2.5 pt-3">
                <div
                  onClick={() => toggleCategory(categoryName)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border cursor-pointer select-none active:scale-[0.99] transition ${style.badge}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">{style.icon}</span>
                    <span className={`text-xs font-bold uppercase tracking-wider ${style.text}`}>
                      {categoryName}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-950/60 text-zinc-300">
                      {items.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${style.text}`}>
                      {categoryMonthlyTotal.toFixed(2)} € / mes.
                    </span>
                    <span className={`text-xs transition-transform ${style.text}`}>
                      {isCollapsed ? '▸' : '▾'}
                    </span>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="space-y-2.5 pl-1">
                    {items.map((sub) => {
                    
                    const days = getDaysUntil(sub.next_billing_date);
                    const isUrgent = sub.status === 'active' && (days <= 3 || sub.is_trial);

                    return (
                      <div
                        key={sub.id}
                        className={`rounded-2xl p-4 border transition ${
                          sub.status === 'cancelled'
                            ? 'bg-zinc-900/30 border-zinc-800/50 opacity-60'
                            : isUrgent
                            ? 'bg-zinc-900 border-amber-500/40'
                            : `bg-zinc-900 border-zinc-800 ${style.border}`
                          
                        }`}
                      >
                        
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-white text-base">{sub.name}</h3>
                      {sub.is_trial && sub.status === 'active' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Skúšobná verzia
                        </span>
                      )}
                      {sub.status === 'paused' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300">
                          Pozastavené
                        </span>
                      )}
                      {sub.status === 'cancelled' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400">
                          Zrušené
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
                      <span>{sub.category}</span>
                      <span>•</span>
                      <span className="text-zinc-300">{sub.member_name}</span>
                      {sub.account_note && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-[120px]">{sub.account_note}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-bold text-white text-base">
                      {Number(sub.amount).toFixed(2)} €
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {sub.billing_cycle === 'monthly'
                        ? 'mesačne'
                        : sub.billing_cycle === 'yearly'
                        ? 'ročne'
                        : 'týždenne'}
                    </div>
                  </div>
                </div>

                {/* Dátum ďalšej platby */}
                {sub.status === 'active' && (
                  <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      {days < 0 ? (
                        <span className="text-red-400 flex items-center gap-1 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5" /> Platba prebehla ({sub.next_billing_date})
                        </span>
                      ) : days === 0 ? (
                        <span className="text-amber-400 flex items-center gap-1 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5" /> Strhne sa DNES!
                        </span>
                      ) : days <= 3 ? (
                        <span className="text-amber-400 flex items-center gap-1 font-semibold">
                          <Clock className="w-3.5 h-3.5" /> Za {days} {days === 1 ? 'deň' : 'dni'} ({sub.next_billing_date})
                        </span>
                      ) : (
                        <span className="text-zinc-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Najbližšia platba: {sub.next_billing_date} (o {days} dní)
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Audit využitia + akcie */}
                <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
                  {sub.status === 'active' ? (
                    <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                      <button
                        onClick={() => updateUsage(sub.id, 'high')}
                        className={`px-2 py-1 rounded-lg text-[11px] transition ${
                          sub.usage_rating === 'high'
                            ? 'bg-emerald-500/20 text-emerald-300 font-semibold'
                            : 'text-zinc-500'
                        }`}
                      >
                        Využívam
                      </button>
                      <button
                        onClick={() => updateUsage(sub.id, 'low')}
                        className={`px-2 py-1 rounded-lg text-[11px] transition ${
                          sub.usage_rating === 'low'
                            ? 'bg-amber-500/20 text-amber-300 font-semibold'
                            : 'text-zinc-500'
                        }`}
                      >
                        Málo
                      </button>
                      <button
                        onClick={() => updateUsage(sub.id, 'unused')}
                        className={`px-2 py-1 rounded-lg text-[11px] transition ${
                          sub.usage_rating === 'unused'
                            ? 'bg-red-500/20 text-red-300 font-semibold'
                            : 'text-zinc-500'
                        }`}
                      >
                        Nepoužívam
                      </button>
                    </div>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center gap-1.5 ml-auto">
                    {sub.status === 'active' && (
                      <>
                        <a
                          href={getGoogleCalendarUrl(sub)}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Pridať pripomienku do Google Kalendára"
                          className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-emerald-400 transition"
                        >
                          <CalendarPlus className="w-4 h-4" />
                        </a>

                        <button
                          onClick={() => openEditModal(sub)}
                          title="Upraviť predplatné"
                          className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setSelectedCancelSub(sub)}
                          className="px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-xs font-semibold flex items-center gap-1 transition"
                        >
                          Zrušiť <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    {sub.status !== 'active' && (
                      <button
                        onClick={() => updateStatus(sub.id, 'active')}
                        title="Obnoviť"
                        className="p-2 rounded-xl bg-zinc-800 text-emerald-400 hover:bg-zinc-700"
                      >
                        <PlayCircle className="w-4 h-4" />
                      </button>
                    )}

                                        <button
                      onClick={() => deleteSubscription(sub.id)}
                      title="Vymazať zo zoznamu"
                      className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
                    );
                  })}
                </div>
               )}
                
              </div>
            );
          })}
        </div>
      )}
      
          
                {/* Banner na dobrovoľnú podporu a spätnú väzbu */}
      <section className="mt-8 mb-24 bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-4 text-center">
        <p className="text-xs font-semibold text-zinc-200">
          Pomáha ti Kľudný Účet udržať prehľad vo výdavkoch? ☕
        </p>
        <p className="text-[11px] text-zinc-400 mt-1">
          Aplikácia je zadarmo a bez reklám. Budem vďačný za dobrovoľný príspevok alebo nápad na vylepšenie.
        </p>

        <div className="grid grid-cols-2 gap-2.5 mt-3.5">
          <a
            href="https://buymeacoffee.com/zabco73"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs transition"
          >
            <span>☕</span>
            <span>Kúp mi kávu</span>
          </a>

          <a
            href="https://www.paypal.me/palicko73"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 font-semibold text-xs transition"
          >
            <span>💙</span>
            <span>PayPal</span>
          </a>
        </div>

        <a
          href="mailto:palicko73@gmail.com?subject=K%C4%BEudn%C3%BD%20%C3%9A%C4%8Det%20%E2%80%93%20N%C3%A1pad%20%2F%20Sp%C3%A4tn%C3%A1%20v%C3%A4zba"
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-950/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 font-medium text-xs transition"
        >
          <span>💡</span>
          <span>Poslať nápad / spätnú väzbu</span>
        </a>
      </section>

      
                      

      

      {/* Plávajúce tlačidlo Pridať */}
      <button
        onClick={() => {
          resetForm();
          setShowAddModal(true);
        }}
        className="fixed bottom-6 right-5 left-5 max-w-md mx-auto py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2 transition z-30"
      >
        <Plus className="w-5 h-5" /> Pridať predplatné alebo skúšobnú verziu
      </button>

      {/* MODÁL: PRIDAŤ / UPRAVIŤ PREDPLATNÉ */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border-t sm:border border-zinc-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white">
                {editingSubId ? 'Upraviť predplatné' : 'Nové predplatné'}
              </h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="p-2 rounded-xl bg-zinc-800 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Rýchly výber z katalógu */}
            {!editingSubId && (
              <div className="mb-4">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Rýchly výber služby (doplní cenu aj návod na zrušenie)
                </label>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Hľadať (napr. Voyo, Netflix, iCloud, AlzaPlus...)"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex gap-1.5 overflow-x-auto pb-1.5">
                  {filteredCatalog.map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => selectTemplate(tpl)}
                      className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap border transition ${
                        formName === tpl.name
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                      }`}
                    >
                      {tpl.name} ({tpl.defaultAmount} €)
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveSubscription} className="space-y-3.5">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Názov služby *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="napr. Netflix, Voyo, Radosť paušál..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Kategória</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Streaming">Streaming</option>
                  <option value="Hudba">Hudba</option>
                  <option value="Mobil a internet">Mobil a internet</option>
                  <option value="Bývanie a energie">Bývanie a energie</option>
                  <option value="Poistenie">Poistenie</option>
                  <option value="Softvér a AI">Softvér a AI</option>
                  <option value="Hry a zábava">Hry a zábava</option>
                  <option value="Doprava a auto">Doprava a auto</option>
                  <option value="Fitness a zdravie">Fitness a zdravie</option>
                  <option value="Banka a financie">Banka a financie</option>
                  <option value="Vzdelávanie">Vzdelávanie</option>
                  <option value="Cloud">Cloud</option>
                  
                  <option value="Iné">Iné</option>
                </select>
              </div>
      
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Suma (€) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="9.99"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Frekvencia</label>
                  <select
                    value={formCycle}
                    onChange={(e) => setFormCycle(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="monthly">Mesačne</option>
                    <option value="yearly">Ročne</option>
                    <option value="weekly">Týždenne</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Ďalšia platba / koniec trialu *</label>
                  <input
                    type="date"
                    required
                    value={formNextDate}
                    onChange={(e) => setFormNextDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Člen domácnosti</label>
                  <input
                    type="text"
                    value={formMember}
                    onChange={(e) => setFormMember(e.target.value)}
                    placeholder="Ja / Manželka / Syn"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formIsTrial}
                  onChange={(e) => setFormIsTrial(e.target.checked)}
                  className="w-4 h-4 accent-amber-500"
                />
                <span className="text-xs text-amber-200 font-medium">
                  Ide o bezplatnú skúšobnú verziu (Trial) – chcem ju zrušiť pred strhnutím!
                </span>
              </label>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Poznámka (napr. cez Google Play, e-mail účtu)</label>
                <input
                  type="text"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="Voliteľné..."
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Priamy odkaz na zrušenie (URL)</label>
                <input
                  type="url"
                  value={formCancelUrl}
                  onChange={(e) => setFormCancelUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition disabled:opacity-50"
              >
                {saving
                  ? 'Ukladám...'
                  : editingSubId
                  ? 'Uložiť zmeny'
                  : 'Uložiť predplatné'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODÁL: NÁVOD NA ZRUŠENIE */}
      {selectedCancelSub && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-zinc-900 border-t sm:border border-zinc-800 w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-white">Zrušiť {selectedCancelSub.name}</h2>
              <button
                onClick={() => setSelectedCancelSub(null)}
                className="p-2 rounded-xl bg-zinc-800 text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-400 mb-4">
              Postupuj podľa krokov nižšie a po dokončení si službu označ ako zrušenú, aby sa prestala počítať do rozpočtu.
            </p>

            {selectedCancelSub.cancel_steps && selectedCancelSub.cancel_steps.length > 0 ? (
              <ol className="space-y-2.5 mb-5">
                {selectedCancelSub.cancel_steps.map((step, idx) => (
                  <li key={idx} className="flex gap-2.5 text-xs text-zinc-200 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 mb-5 space-y-2">
                <p>1. Ak si službu platil cez mobil, skontroluj najprv <strong>Obchod Google Play → Platby a odbery</strong> (alebo Apple ID → Odbery).</p>
                <p>2. Ak si sa registroval priamo na webe služby, prihlás sa do svojho účtu cez prehliadač a otvor sekciu <strong>Účet / Fakturácia / Predplatné</strong>.</p>
              </div>
            )}

            <div className="space-y-2.5">
              {selectedCancelSub.cancel_url && (
                <a
                  href={selectedCancelSub.cancel_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                >
                  Otvoriť stránku zrušenia <ExternalLink className="w-4 h-4" />
                </a>
              )}

              <button
                onClick={() => updateStatus(selectedCancelSub.id, 'cancelled')}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <CheckCircle2 className="w-4 h-4" /> Hotovo, už som to zrušil
              </button>

              <button
                onClick={() => updateStatus(selectedCancelSub.id, 'paused')}
                className="w-full py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs flex items-center justify-center gap-1.5"
              >
                <PauseCircle className="w-3.5 h-3.5" /> Len dočasne pozastaviť
              </button>
            </div>
          </div>
        </div>
       
      )}
    </div>
    );
  }
     
        
    


      
  

