export type NavItem = { href: string; label: string; tone?: 'crisis' };
export type NavGroup = { title: string; items: NavItem[] };

export const nav: NavGroup[] = [
  {
    title: 'Leitura',
    items: [
      { href: '/', label: 'Hoje' },
      { href: '/historia', label: 'A história' },
      { href: '/jornada', label: 'Jornada de Moisés' },
      { href: '/biblioteca', label: 'Biblioteca' }
    ]
  },
  {
    title: 'Conversa',
    items: [
      { href: '/vozes', label: 'O coro' },
      { href: '/perguntas', label: 'Perguntas' }
    ]
  },
  {
    title: 'Práticas',
    items: [
      { href: '/orar', label: 'Orar' },
      { href: '/memorizar', label: 'Memorizar' },
      { href: '/lectio', label: 'Lectio' },
      { href: '/caminho', label: 'Caminho' }
    ]
  },
  {
    title: 'Você',
    items: [
      { href: '/conta', label: 'Sua conta' },
      { href: '/ajustes', label: 'Ajustes' },
      { href: '/ajuda', label: 'Preciso de ajuda', tone: 'crisis' }
    ]
  }
];

/** The five entries a phone tab bar can hold without crowding. */
export const tabItems: NavItem[] = [
  nav[0].items[0],
  nav[0].items[1],
  nav[1].items[0],
  nav[2].items[0],
  nav[3].items[0]
];
