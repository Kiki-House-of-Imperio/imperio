// Conteúdo de exemplo — aparece enquanto o Supabase não estiver configurado.
// Os textos cadastráveis no painel usam lorem ipsum; cargos e categorias seguem os valores reais das listas.
const p1 = ' A Kiki House of Império é um corpo coletivo que pulsa, performa e transforma. Fundada no Rio de Janeiro, em abril de 2019, por Legendary Father Luky Império e Legendary Mother Makayla Império, nasce como um gesto político e poético: a afirmação radical das potências LGBTQIAPN+ e periféricas, que ressignificam a arte como espaço de pertencimento, cura e resistência.\nA Império é mais que uma house — é um território simbólico, onde dança, performance e afeto se entrelaçam, constituindo uma linguagem própria, vibrante e insurgente. Através do voguing e das múltiplas expressões da cultura ballroom e demais expressões, o coletivo reescreve narrativas, desestabiliza padrões e celebra existências que historicamente foram silenciadas.'
const p2 = `De sua raiz no Rio, a Império floresceu, abrindo capítulos que reverberam sua estética e filosofia em diversos pontos do Brasil:
	•	Campinas (SP) — desde 24 de agosto de 2019
	•	Juiz de Fora (MG) — desde 20 de julho de 2020
	•	João Pessoa (PB) — desde 24 de abril de 2022
	•	Belo Horizonte (MG) — desde 13 de novembro de 2022
	•	Fortaleza (CE) — desde 11 de novembro de 2023`
const p3 = 'Em cada cidade, a Império é corpo e verbo: promove oficinas, workshops e vivências que disseminam a cultura ballroom como um campo de criação artística e emancipação subjetiva. Seus integrantes são performers, educadores, curadores e líderes natos, que entrelaçam técnica, estética e política em ações que ultrapassam o espaço físico da pista.\nOrganizando balls, encontros e formações, a Kiki House of Império transforma a cena em presença e presença em legado. A House fomenta não apenas a dança, mas o gesto ancestral de criar mundos onde corpos dissidentes possam experimentar potência, beleza e liberdade.\nA Kiki House of Império é, assim, um monumento em movimento: arte viva, resistência encarnada, performance que atravessa e expande os limites do corpo e da cidade.\nImpério: onde a arte é ato, e o ato, sempre, é político.'
export const DEMO_SETTINGS = {
  instagram: 'thehouseofimperio',
  tagline: 'This is Imperio B*tch\nThe Master Kiki House',
  manifesto: 'Império: onde a arte é ato, e o ato, sempre, é político.',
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
