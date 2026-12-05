// Conteúdo de exemplo — aparece enquanto o Supabase não estiver configurado.
// Os textos cadastráveis no painel usam lorem ipsum; cargos e categorias seguem os valores reais das listas.
const p1 = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
const p2 = 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
const p3 = 'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.'
export const DEMO_SETTINGS = {
  instagram: 'thehouseofimperio',
  tagline: 'Lorem ipsum dolor sit amet\nConsectetur adipiscing elit.',
  manifesto: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua — ut enim ad minim veniam.',
  about: `${p1}\n\n${p2}\n\n${p3}`,
}
const d = (n) => new Date(Date.now() + n * 864e5).toISOString()
export const DEMO = {
  members: [
    { id: 'm1', slug: 'lorem-ipsum', name: 'Lorem Ipsum', role: 'Mother', tagline: 'Lorem ipsum dolor sit amet.', bio: `${p1}\n\n${p2}`, categories: ['Face', 'Runway', 'Performance'], instagram: 'thehouseofimperio', photo_url: null, achievements: [{ y: '2026', t: 'Lorem ipsum dolor sit amet' }, { y: '2024', t: 'Consectetur adipiscing elit' }] },
    { id: 'm2', slug: 'dolor-sit', name: 'Dolor Sit', role: 'Father', tagline: 'Consectetur adipiscing elit.', bio: p1, categories: ['Vogue Femme', 'Bizarre'], achievements: [{ y: '2025', t: 'Sed do eiusmod tempor' }] },
    { id: 'm3', slug: 'amet-consectetur', name: 'Amet Consectetur', role: 'Overall Mother', tagline: 'Sed do eiusmod tempor.', bio: p2, categories: ['Realness', 'Best Dressed'], achievements: [] },
    { id: 'm4', slug: 'adipiscing-elit', name: 'Adipiscing Elit', role: 'Prince', tagline: 'Ut enim ad minim veniam.', bio: p3, categories: ['Face', 'Sex Siren'], achievements: [] },
    { id: 'm5', slug: 'tempor-incididunt', name: 'Tempor Incididunt', role: 'Membro', tagline: 'Quis nostrud exercitation.', bio: p1, categories: ['Runway'], achievements: [] },
  ],
  news: [
    { id: 'n1', title: 'Lorem ipsum dolor sit amet, consectetur adipiscing', tag: 'Lorem', excerpt: 'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.', body: `${p1}\n\n${p2}\n\n${p3}`, published_at: d(-7) },
    { id: 'n2', title: 'Ut enim ad minim veniam, quis nostrud exercitation', tag: 'Ipsum', excerpt: 'Duis aute irure dolor in reprehenderit in voluptate velit esse.', body: `${p2}\n\n${p1}`, published_at: d(-20) },
    { id: 'n3', title: 'Excepteur sint occaecat cupidatat non proident', tag: 'Dolor', excerpt: 'Sunt in culpa qui officia deserunt mollit anim id est laborum.', body: `${p3}\n\n${p2}`, published_at: d(-35) },
  ],
  media: ['Lorem Ipsum|Balls', 'Dolor Sit|Bastidores', 'Amet Consectetur|Troféus', 'Adipiscing Elit|Ensaios', 'Sed Do Eiusmod|Balls', 'Tempor Incididunt|Zines', 'Ut Labore|Balls', 'Dolore Magna|Bastidores', 'Aliqua Enim|Ensaios'].map((s, i) => {
    const [title, category] = s.split('|')
    return { id: 'a' + i, title, category, year: 2026 - (i % 3), caption: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.', url: null, member_id: null, created_at: d(-i) }
  }),
}
