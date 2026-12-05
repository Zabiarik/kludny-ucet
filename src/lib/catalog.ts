export interface ServiceTemplate {
  name: string;
  category: string;
  defaultAmount: number;
  defaultCycle?: 'weekly' | 'monthly' | 'yearly';
  cancelUrl: string;
  cancelSteps: string[];
}

export const SERVICE_CATALOG: ServiceTemplate[] = [
  // 1. BÝVANIE A ENERGIE
  {
    name: 'Nájom / Hypotéka',
    category: 'Bývanie a energie',
    defaultAmount: 550.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj výšku trvalého príkazu alebo inkasa vo svojom internet bankingu.',
      'Pri zmene výšky nájmu uprav sumu trvalého príkazu najneskôr 3 dni pred splatnosťou.',
    ],
  },
  {
    name: 'Elektrina (ZSE / SSE / VSE)',
    category: 'Bývanie a energie',
    defaultAmount: 45.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.zse.sk/moja-zona',
    cancelSteps: [
      'Prihlás sa do zákazníckej zóny dodávateľa (Moja ZSE, eSlužby SSE alebo Moja VSE).',
      'Skontroluj výšku mesačných zálohových platieb a dátum splatnosti.',
    ],
  },
  {
    name: 'Plyn (SPP / innogy)',
    category: 'Bývanie a energie',
    defaultAmount: 35.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.spp.sk/zakaznicka-zona',
    cancelSteps: [
      'Prihlás sa do zákazníckej zóny Moje SPP a skontroluj rozpis zálohových platieb.',
    ],
  },
  {
    name: 'Voda a stočné / Správca bytu',
    category: 'Bývanie a energie',
    defaultAmount: 65.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj predpis zálohových platieb od správcu bytového domu alebo vodární.',
    ],
  },
  {
    name: 'Optický internet a TV',
    category: 'Bývanie a energie',
    defaultAmount: 24.9,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj viazanosť zmluvy v aplikácii operátora (Telekom, Orange, O2, Swan, Antik).',
      'Výpoveď zmluvy sa podáva spravidla 1 mesiac vopred.',
    ],
  },
  {
    name: 'Odvoz odpadu a daň z nehnuteľnosti',
    category: 'Bývanie a energie',
    defaultAmount: 85.0,
    defaultCycle: 'yearly',
    cancelUrl: '',
    cancelSteps: [
      'Ročný výmer od mesta alebo obce – skontroluj splatnosť na rozhodnutí z úradu.',
    ],
  },

  // 2. AUTO A DOPRAVA
  {
    name: 'Benzín / Nafta (mesačný rozpočet)',
    category: 'Auto a doprava',
    defaultAmount: 120.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Pravidelný mesačný odhad tankovania – uprav sumu podľa reálnej mesačnej spotreby.',
    ],
  },
  {
    name: 'PZP – Povinné zmluvné poistenie',
    category: 'Auto a doprava',
    defaultAmount: 145.0,
    defaultCycle: 'yearly',
    cancelUrl: '',
    cancelSteps: [
      'Výpoveď PZP musí byť doručená poisťovni najneskôr 6 týždňov pred výročným dňom zmluvy.',
      'Pred výročím si porovnaj ponuky v porovnávačoch (Netfinancie, Superpoistenie).',
    ],
  },
  {
    name: 'Havarijné poistenie (KASKO)',
    category: 'Auto a doprava',
    defaultAmount: 380.0,
    defaultCycle: 'yearly',
    cancelUrl: '',
    cancelSteps: [
      'Výpoveď KASKO je potrebné podať písomne najneskôr 6 týždňov pred koncom poistného obdobia.',
    ],
  },
  {
    name: 'Diaľničná známka SR (365-dňová)',
    category: 'Auto a doprava',
    defaultAmount: 90.0,
    defaultCycle: 'yearly',
    cancelUrl: 'https://eznamka.sk',
    cancelSteps: [
      'Over platnosť známky na eznamka.sk podľa EČV vozidla.',
      'Známka sa neobnovuje automaticky – pred vypršaním si nastav pripomienku.',
    ],
  },
  {
    name: 'STK a Emisná kontrola (rezerva)',
    category: 'Auto a doprava',
    defaultAmount: 45.0,
    defaultCycle: 'yearly',
    cancelUrl: '',
    cancelSteps: [
      'Kontrola prebieha raz za 2 roky (cca 90 € spolu) – ročná rezerva 45 € pokryje celú sumu.',
    ],
  },
  {
    name: 'Servis, prezúvanie a umývarka',
    category: 'Auto a doprava',
    defaultAmount: 25.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Mesačný fond na prezutie pneumatík, výmenu oleja a pravidelnú údržbu auta.',
    ],
  },

  // 3. POISTKY A FINANCIE
  {
    name: 'Poistenie bytu / domu a domácnosti',
    category: 'Poistky a financie',
    defaultAmount: 120.0,
    defaultCycle: 'yearly',
    cancelUrl: '',
    cancelSteps: [
      'Výpoveď je potrebné podať najneskôr 6 týždňov pred výročným dňom poistnej zmluvy.',
    ],
  },
  {
    name: 'Životné a úrazové poistenie',
    category: 'Poistky a financie',
    defaultAmount: 35.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj poistné podmienky a rozsah krytia v klientskom portáli poisťovne.',
      'Výpoveď sa podáva minimálne 6 týždňov pred koncom poistného obdobia.',
    ],
  },
  {
    name: 'Celoročné cestovné poistenie',
    category: 'Poistky a financie',
    defaultAmount: 45.0,
    defaultCycle: 'yearly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj, či už nemáš cestovné poistenie zahrnuté v balíku k platobnej karte v banke.',
    ],
  },
  {
    name: 'Poplatok za bankový účet / kartu',
    category: 'Poistky a financie',
    defaultAmount: 6.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj podmienky pre 100 % zľavu z poplatku za vedenie účtu vo svojej banke.',
    ],
  },
  {
    name: 'Pravidelné investovanie / Sporenie (ETF)',
    category: 'Poistky a financie',
    defaultAmount: 100.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Trvalý príkaz na investičný alebo sporiaci účet – upravíš priamo v internet bankingu.',
    ],
  },

  // 4. MOBIL A INTERNET
  {
    name: 'Radosť – 7 € program (4 GB)',
    category: 'Mobil a internet',
    defaultAmount: 7.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.radost.sk/programy',
    cancelSteps: [
      'Otvor aplikáciu Radosť → Môj program → Zmeniť program alebo vypni automatickú platbu.',
    ],
  },
  {
    name: 'Radosť – 12 € program (10 GB)',
    category: 'Mobil a internet',
    defaultAmount: 12.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.radost.sk/programy',
    cancelSteps: [
      'Otvor aplikáciu Radosť → Môj program → Zmeniť program alebo vypni automatickú obnovu.',
    ],
  },
  {
    name: 'Radosť – 17 € program (Dátová)',
    category: 'Mobil a internet',
    defaultAmount: 17.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.radost.sk/programy',
    cancelSteps: [
      'Otvor aplikáciu Radosť → Môj program a zruš automatické obnovovanie.',
    ],
  },
  {
    name: 'Radosť – 23 € program (Nekonečná)',
    category: 'Mobil a internet',
    defaultAmount: 23.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.radost.sk/programy',
    cancelSteps: [
      'Otvor aplikáciu Radosť → Môj program a uprav alebo pozastav program.',
    ],
  },
  {
    name: 'O2 Paušál – Základný / Pohodový',
    category: 'Mobil a internet',
    defaultAmount: 29.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://moje.o2.sk',
    cancelSteps: [
      'Prihlás sa do Moje O2 → detail čísla → Zmena programu alebo Zrušenie služby.',
    ],
  },
  {
    name: 'Orange – Paušál Go / Komplet',
    category: 'Mobil a internet',
    defaultAmount: 25.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.orange.sk/moj-orange',
    cancelSteps: [
      'Prihlás sa do Môj Orange alebo zavolaj na 905 a over viazanosť zariadenia.',
    ],
  },
  {
    name: 'Telekom – Paušál Základ / Nekonečno',
    category: 'Mobil a internet',
    defaultAmount: 25.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.telekom.sk/moj-telekom',
    cancelSteps: [
      'Otvor aplikáciu Telekom alebo Môj Telekom → skontroluj viazanosť a zmeň program.',
    ],
  },
  {
    name: '4ka – SLOBODA 100 / 300 / Nekonečno',
    category: 'Mobil a internet',
    defaultAmount: 12.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://moja.4ka.sk',
    cancelSteps: [
      'Otvor Moja 4ka → Moje služby → vypni automatickú obnovu balíka SLOBODA.',
    ],
  },

  // 5. CLOUD A AI
  {
    name: 'Google One – Basic (100 GB)',
    category: 'Cloud a AI',
    defaultAmount: 1.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://one.google.com/settings',
    cancelSteps: [
      'Otvor one.google.com/settings → Zrušiť členstvo (Cancel membership).',
    ],
  },
  {
    name: 'Google One – Standard (200 GB)',
    category: 'Cloud a AI',
    defaultAmount: 2.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://one.google.com/settings',
    cancelSteps: [
      'Otvor one.google.com/settings → Zmeniť plán členstva alebo Zrušiť členstvo.',
    ],
  },
  {
    name: 'Google One – Premium (2 TB)',
    category: 'Cloud a AI',
    defaultAmount: 9.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://one.google.com/settings',
    cancelSteps: [
      'Otvor one.google.com/settings → Zmeniť plán členstva alebo Zrušiť členstvo.',
    ],
  },
  {
    name: 'Google One – AI Premium (2 TB + Gemini)',
    category: 'Cloud a AI',
    defaultAmount: 21.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://one.google.com/settings',
    cancelSteps: [
      'Otvor one.google.com/settings → Zmeniť plán členstva a prepni späť na nižší balík.',
    ],
  },
  {
    name: 'iCloud+ (50 GB / 200 GB / 2 TB)',
    category: 'Cloud a AI',
    defaultAmount: 2.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://support.apple.com/sk-sk/118428',
    cancelSteps: [
      'Na iPhone otvor Nastavenia → Apple ID → iCloud → Spravovať úložisko → Zmeniť plán.',
    ],
  },
  {
    name: 'Microsoft 365 Personal',
    category: 'Cloud a AI',
    defaultAmount: 7.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://account.microsoft.com/services',
    cancelSteps: [
      'Prihlás sa na account.microsoft.com/services → Spravovať → Zrušiť predplatné.',
    ],
  },
  {
    name: 'ChatGPT Plus',
    category: 'Cloud a AI',
    defaultAmount: 22.0,
    defaultCycle: 'monthly',
    cancelUrl: 'https://chatgpt.com/#settings/Subscription',
    cancelSteps: [
      'Otvor chatgpt.com → Profil → Nastavenia → Predplatné → Spravovať → Zrušiť plán.',
    ],
  },

  // 6. STREAMING VIDEO A HUDBA
  {
    name: 'YouTube Premium (Individual)',
    category: 'Streaming',
    defaultAmount: 7.19,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.youtube.com/paid_memberships',
    cancelSteps: [
      'Otvor youtube.com/paid_memberships → Spravovať členstvo → Deaktivovať.',
    ],
  },
  {
    name: 'YouTube Premium (Family)',
    category: 'Streaming',
    defaultAmount: 10.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.youtube.com/paid_memberships',
    cancelSteps: [
      'Otvor youtube.com/paid_memberships → Spravovať členstvo → Deaktivovať rodinný balík.',
    ],
  },
  {
    name: 'Netflix – Basic / Standard / Premium',
    category: 'Streaming',
    defaultAmount: 11.49,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.netflix.com/cancelplan',
    cancelSteps: [
      'Prihlás sa na netflix.com/cancelplan → Dokončiť zrušenie.',
    ],
  },
  {
    name: 'Voyo štandard / maximum',
    category: 'Streaming',
    defaultAmount: 7.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://voyo.markiza.sk/moj-ucet',
    cancelSteps: [
      'Prihlás sa na voyo.markiza.sk → Môj účet → Predplatné → Zrušiť predplatné.',
    ],
  },
  {
    name: 'Canal+',
    category: 'Streaming',
    defaultAmount: 7.49,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.canalplus.sk/moj-ucet',
    cancelSteps: [
      'Prihlás sa na canalplus.sk → Môj účet → Zrušiť automatické obnovovanie.',
    ],
  },
  {
    name: 'Max (HBO)',
    category: 'Streaming',
    defaultAmount: 7.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://auth.max.com/subscription',
    cancelSteps: [
      'Otvor max.com → Profil → Predplatné → Zrušiť predplatné.',
    ],
  },
  {
    name: 'Disney+',
    category: 'Streaming',
    defaultAmount: 8.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.disneyplus.com/account',
    cancelSteps: [
      'Prihlás sa na disneyplus.com → Profil → Účet → Predplatné → Zrušiť.',
    ],
  },
  {
    name: 'SkyShowtime',
    category: 'Streaming',
    defaultAmount: 5.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.skyshowtime.com/sk/account',
    cancelSteps: [
      'Prihlás sa na skyshowtime.com → Účet → Plány a platby → Zrušiť plán.',
    ],
  },
  {
    name: 'Spotify Premium (Individual / Family)',
    category: 'Streaming',
    defaultAmount: 6.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.spotify.com/sk/account/overview/',
    cancelSteps: [
      'Prihlás sa cez prehliadač na spotify.com/sk/account → Váš plán → Zrušiť Premium.',
    ],
  },

  // 7. RODINA, ZDRAVIE A VOĽNÝ ČAS
  {
    name: 'Školská jedáleň / obedy',
    category: 'Rodina a zdravie',
    defaultAmount: 35.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj stav kreditu v aplikácii EduPage alebo v školskej jedálni.',
    ],
  },
  {
    name: 'Krúžky, tréningy / Školský klub',
    category: 'Rodina a zdravie',
    defaultAmount: 30.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Pravidelný príspevok na krúžky, ZUŠ alebo športový klub.',
    ],
  },
  {
    name: 'Lieky, vitamíny a drogeria',
    category: 'Rodina a zdravie',
    defaultAmount: 30.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Mesačný rozpočet na pravidelné lieky, doplnky výživy a hygienu.',
    ],
  },
  {
    name: 'Fitko / Šport / Plaváreň',
    category: 'Rodina a zdravie',
    defaultAmount: 39.0,
    defaultCycle: 'monthly',
    cancelUrl: '',
    cancelSteps: [
      'Skontroluj automatické strhávanie permanentky v aplikácii fitness centra.',
    ],
  },
  {
    name: 'AlzaPlus+ / Wolt+ / Bolt Plus',
    category: 'Rodina a zdravie',
    defaultAmount: 4.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://www.alza.sk/moje-alza/alzaplus',
    cancelSteps: [
      'Otvor nastavenia členstva v príslušnej aplikácii (Alza, Wolt alebo Bolt) a zruš obnovu.',
    ],
  },
  {
    name: 'Brawl Pass / PS Plus / Xbox Game Pass',
    category: 'Rodina a zdravie',
    defaultAmount: 8.99,
    defaultCycle: 'monthly',
    cancelUrl: 'https://play.google.com/store/account/subscriptions',
    cancelSteps: [
      'Otvor Google Play → Platby a odbery → Odbery (alebo účet PlayStation / Xbox) → Zrušiť odber.',
    ],
  },
];
