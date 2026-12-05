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

const EXTRA_SK_TEMPLATES: ServiceTemplate[] = [
  {
    name: 'Voyo',
    category: 'Streaming',
    defaultAmount: 5.99,
    cancelUrl: 'https://voyo.markiza.sk/moj-ucet',
    cancelSteps: [
      'Prihlás sa na webe voyo.markiza.sk do svojho účtu.',
      'Prejdi do sekcie Môj účet → Predplatné.',
      'Klikni na Zrušiť predplatné a potvrď ukončenie.',
    ],
  },
  {
    name: 'Canal+',
    category: 'Streaming',
    defaultAmount: 7.49,
    cancelUrl: 'https://www.canalplus.sk/moj-ucet',
    cancelSteps: [
      'Otvor web canalplus.sk a prihlás sa do profilu.',
      'V časti Môj účet otvor správu predplatného.',
      'Zvoľ Zrušiť automatické obnovovanie.',
    ],
  },
  {
    name: 'Max (HBO)',
    category: 'Streaming',
    defaultAmount: 7.99,
    cancelUrl: 'https://auth.max.com/subscription',
    cancelSteps: [
      'Otvor max.com a prihlás sa do svojho účtu.',
      'Klikni na ikonu profilu vpravo hore → Predplatné.',
      'Vyber Zrušiť predplatné a potvrď.',
    ],
  },
  {
    name: 'SkyShowtime',
    category: 'Streaming',
    defaultAmount: 5.99,
    cancelUrl: 'https://www.skyshowtime.com/sk/account',
    cancelSteps: [
      'Prihlás sa na skyshowtime.com.',
      'Otvor Účet → Plány a platby.',
      'Klikni na Zrušiť plán a dokonči potvrdenie.',
    ],
  },
  {
    name: 'Disney+',
    category: 'Streaming',
    defaultAmount: 8.99,
    cancelUrl: 'https://www.disneyplus.com/account',
    cancelSteps: [
      'Prihlás sa cez prehliadač na disneyplus.com.',
      'Klikni na svoj profil → Účet → Predplatné.',
      'Zvoľ Zrušiť predplatné.',
    ],
  },
  {
    name: 'iCloud+',
    category: 'Cloud',
    defaultAmount: 2.99,
    cancelUrl: 'https://support.apple.com/sk-sk/118428',
    cancelSteps: [
      'Na iPhone/iPade otvor Nastavenia → svoje meno (Apple ID) → iCloud.',
      'Ťukni na Spravovať úložisko účtu → Zmeniť plán úložiska.',
      'Vyber Možnosti zníženia plánu a zvoľ bezplatných 5 GB.',
    ],
  },
  {
    name: 'Google One',
    category: 'Cloud',
    defaultAmount: 1.99,
    cancelUrl: 'https://one.google.com/settings',
    cancelSteps: [
      'Otvor one.google.com/settings.',
      'Rozbaľ položku Zrušiť členstvo.',
      'Klikni na Zrušiť členstvo a potvrď.',
    ],
  },
  {
    name: 'PlayStation Plus',
    category: 'Hry',
    defaultAmount: 8.99,
    cancelUrl: 'https://www.playstation.com/acct/management',
    cancelSteps: [
      'Prihlás sa do svojho účtu PlayStation Network cez web alebo konzolu.',
      'Prejdi do časti Predplatné (Subscriptions).',
      'Pri PlayStation Plus vyber Zrušiť predplatné (Cancel Subscription).',
    ],
  },
  {
    name: 'Xbox Game Pass',
    category: 'Hry',
    defaultAmount: 10.99,
    cancelUrl: 'https://account.microsoft.com/services',
    cancelSteps: [
      'Prihlás sa na account.microsoft.com/services.',
      'Pri Xbox Game Pass klikni na Spravovať (Manage).',
      'Zvoľ Zrušiť predplatné (Cancel subscription).',
    ],
  },
  {
    name: 'AlzaPlus+',
    category: 'Nákupy',
    defaultAmount: 1.0,
    cancelUrl: 'https://www.alza.sk/moje-alza/alzaplus',
    cancelSteps: [
      'Prihlás sa na alza.sk do sekcie Moja Alza → AlzaPlus+.',
      'Klikni na Nastavenie členstva.',
      'Zruš automatické predlžovanie členstva.',
    ],
  },
  {
    name: 'Wolt+',
    category: 'Doprava a jedlo',
    defaultAmount: 4.99,
    cancelUrl: 'https://wolt.com/sk/me/wolt-plus',
    cancelSteps: [
      'Otvor aplikáciu Wolt alebo web wolt.com.',
      'Prejdi do Profil → Wolt+.',
      'Ťukni na Spravovať členstvo → Zrušiť členstvo.',
    ],
  },
  {
    name: 'Bolt Plus',
    category: 'Doprava a jedlo',
    defaultAmount: 4.99,
    cancelUrl: 'https://bolt.eu',
    cancelSteps: [
      'Otvor aplikáciu Bolt v telefóne.',
      'V ľavom hornom menu ťukni na Bolt Plus.',
      'Prejdi nadol na Spravovať predplatné a zvoľ Zrušiť.',
    ],
  },
  {
    name: 'Radosť / O2 Paušál',
    category: 'Telekomunikácie',
    defaultAmount: 15.0,
    cancelUrl: 'https://www.radost.digital',
    cancelSteps: [
      'Otvor aplikáciu Radosť (alebo Moje O2).',
      'Prejdi do sekcie Môj program / Platby.',
      'Vypni automatickú obnovu balíka alebo zmeň program.',
    ],
  },
  {
    name: 'ChatGPT Plus',
    category: 'AI a práca',
    defaultAmount: 22.0,
    cancelUrl: 'https://chatgpt.com/#settings/Subscription',
    cancelSteps: [
      'Otvor chatgpt.com a klikni na svoj profil vľavo dole.',
      'Vyber Nastavenia (Settings) → Predplatné (Subscription).',
      'Klikni na Spravovať (Manage) → Zrušiť plán.',
    ],
  },
];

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

  const fetchSubscriptions = async () => {
    setLoadingSubs(true);
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .order('next_billing_date', { ascending: true });

    if (!error && data) {
      setSubs(data as Subscription[]);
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

  const fullCatalog = useMemo(() => {
    const existingNames = new Set(SERVICE_CATALOG.map((item) => item.name.toLowerCase()));
    const merged = [...SERVICE_CATALOG];
    EXTRA_SK_TEMPLATES.forEach((item) => {
      if (!existingNames.has(item.name.toLowerCase())) {
        merged.push(item);
      }
    });
    return merged;
  }, []);

  const filteredCatalog = useMemo(() => {
    if (!catalogSearch.trim()) return fullCatalog;
    return fullCatalog.filter(
      (item) =>
        item.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(catalogSearch.toLowerCase())
    );
  }, [catalogSearch, fullCatalog]);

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
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-white">Kľudný Účet</h1>
            <p className="text-[11px] text-zinc-400 truncate max-w-[180px]">{user.email}</p>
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

      {/* Zoznam predplatných */}
      {loadingSubs ? (
        <div className="text-center py-12 text-zinc-500 text-sm">Načítavam predplatné...</div>
      ) : filteredSubs.length === 0 ? (
        <div className="bg-zinc-900/60 border border-dashed border-zinc-800 rounded-2xl p-8 text-center">
          <Bell className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-white font-semibold text-base">Zatiaľ žiadne predplatné</h3>
          <p className="text-zinc-400 text-xs mt-1 max-w-xs mx-auto">
            Pridaj si Netflix, Spotify, Voyo alebo skúšobnú verziu a my ťa včas upozorníme pred strhnutím platby.
          </p>
          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-sm"
          >
            <Plus className="w-4 h-4" /> Pridať prvé predplatné
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredSubs.map((sub) => {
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
                    : 'bg-zinc-900 border-zinc-800'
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
