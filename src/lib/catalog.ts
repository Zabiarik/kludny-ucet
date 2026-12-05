export interface ServiceTemplate {
  name: string;
  category: string;
  defaultAmount: number;
  cancelUrl: string;
  cancelSteps: string[];
}

export const SERVICE_CATALOG: ServiceTemplate[] = [
  {
    name: 'Netflix',
    category: 'Streaming',
    defaultAmount: 10.99,
    cancelUrl: 'https://www.netflix.com/cancelplan',
    cancelSteps: [
      'Otvor odkaz vyššie a prihlás sa cez internetový prehliadač (nie cez appku v mobile).',
      'V profile vyber Účet (Account).',
      'Klikni na tlačidlo Zrušiť členstvo (Cancel Membership) a potvrď.'
    ]
  },
  {
    name: 'Spotify Premium',
    category: 'Hudba',
    defaultAmount: 6.49,
    cancelUrl: 'https://www.spotify.com/sk/account/overview/',
    cancelSteps: [
      'Prihlás sa na webe Spotify (v mobilnej aplikácii sa predplatné zrušiť nedá).',
      'Prejdi do sekcie Váš program (Your plan) a klikni na Zmeniť program.',
      'Posuň sa úplne dole na Spotify Free a klikni na Zrušiť Premium.'
    ]
  },
  {
    name: 'YouTube Premium',
    category: 'Streaming',
    defaultAmount: 7.19,
    cancelUrl: 'https://www.youtube.com/paid_memberships',
    cancelSteps: [
      'Otvor odkaz Platené členstvá.',
      'Klikni na Spravovať členstvo pri YouTube Premium.',
      'Zvoľ Deaktivovať a následne Pokračovať v rušení.'
    ]
  },
  {
    name: 'Voyo',
    category: 'Streaming',
    defaultAmount: 7.99,
    cancelUrl: 'https://voyo.markiza.sk/moj-ucet/predplatne',
    cancelSteps: [
      'Prihlás sa na webe voyo.markiza.sk v prehliadači.',
      'Klikni na ikonu svojho profilu -> Moje predplatné.',
      'Vyber Zrušiť predplatné (ideálne aspoň 24 hodín pred koncom obdobia).'
    ]
  },
  {
    name: 'Disney+',
    category: 'Streaming',
    defaultAmount: 8.99,
    cancelUrl: 'https://www.disneyplus.com/account',
    cancelSteps: [
      'Prihlás sa do účtu cez webový prehliadač.',
      'Klikni na svoje Predplatné v sekcii Účet.',
      'Vyber Zrušiť predplatné a potvrď dôvod.'
    ]
  },
  {
    name: 'iCloud+',
    category: 'Cloud',
    defaultAmount: 2.99,
    cancelUrl: 'https://support.apple.com/sk-sk/108047',
    cancelSteps: [
      'Na iPhone/iPade otvor Nastavenia -> ťukni na svoje meno.',
      'Vyber iCloud -> Spravovať úložisko účtu -> Zmeniť tarifu úložiska.',
      'Ťukni na Možnosti zníženia tarify a zvoľ bezplatných 5 GB.'
    ]
  },
  {
    name: 'Google One',
    category: 'Cloud',
    defaultAmount: 1.99,
    cancelUrl: 'https://one.google.com/settings',
    cancelSteps: [
      'Otvor nastavenia Google One na odkaze vyššie.',
      'Rozklikni možnosť Zrušiť členstvo.',
      'Potvrď zrušenie tarify.'
    ]
  },
  {
    name: 'ChatGPT Plus',
    category: 'AI & Práca',
    defaultAmount: 22.99,
    cancelUrl: 'https://chatgpt.com/#settings/Subscription',
    cancelSteps: [
      'Klikni na svoj profil vľavo dole -> Nastavenia (Settings).',
      'Otvor záložku Predplatné (Subscription).',
      'Klikni na Spravovať (Manage) -> Zrušiť program (Cancel plan).'
    ]
  },
  {
    name: 'PlayStation Plus',
    category: 'Hry',
    defaultAmount: 8.99,
    cancelUrl: 'https://www.playstation.com/acct/management',
    cancelSteps: [
      'Prihlás sa do PlayStation účtu cez odkaz vyššie.',
      'V menu vyber Predplatné (Subscription).',
      'Pri PS Plus klikni na Zrušiť predplatné.'
    ]
  }
];
