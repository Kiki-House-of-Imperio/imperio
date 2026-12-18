// Cargos gravados no banco (não traduzir: são dados, não textos de interface).
// ROLES está na ordem da hierarquia: é a ordem das listas de membros no site e no painel.
// Todos os cargos de LEADERSHIP aparecem em "A liderança da casa"; MEMBER é o cargo padrão.
export const MEMBER = 'Membro'
export const ROLES = ['Overall Mother', 'Overall Father', 'Mother', 'Father', 'Overseer', 'Godmother', 'Godfather', 'Princess', 'Prince', MEMBER]
export const LEADERSHIP = ROLES.filter((r) => r !== MEMBER)
export const isLeader = (role) => LEADERSHIP.includes(role)

// Comparadores para Array.sort: por nome, e por cargo (mesmo cargo → ordem alfabética).
const rank = (role) => { const i = ROLES.indexOf(role); return i < 0 ? ROLES.length : i }
export const byName = (a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR', { sensitivity: 'base' })
export const byRole = (a, b) => rank(a.role) - rank(b.role) || byName(a, b)
