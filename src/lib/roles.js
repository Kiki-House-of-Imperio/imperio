// Cargos gravados no banco (não traduzir: são dados, não textos de interface).
// LEVELS é a hierarquia, do mais alto ao mais baixo: é a ordem das listas de membros no site e no painel.
// Cargos no mesmo nível empatam (Princess = Godmother, Prince = Godfather) e são ordenados por nome.
// Todos os cargos de LEADERSHIP aparecem em "A liderança da casa"; MEMBER é o cargo padrão.
export const MEMBER = 'Membro'
const LEVELS = [
  ['Overall Mother'],
  ['Overall Father'],
  ['Mother'],
  ['Father'],
  ['Overseer'],
  ['Princess', 'Godmother'],
  ['Prince', 'Godfather'],
  [MEMBER],
]
export const ROLES = LEVELS.flat()
export const LEADERSHIP = ROLES.filter((r) => r !== MEMBER)
export const isLeader = (role) => LEADERSHIP.includes(role)

// Comparadores para Array.sort: por nome, e por cargo (mesmo nível → ordem alfabética).
const rank = (role) => { const i = LEVELS.findIndex((level) => level.includes(role)); return i < 0 ? LEVELS.length : i }
export const byName = (a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR', { sensitivity: 'base' })
export const byRole = (a, b) => rank(a.role) - rank(b.role) || byName(a, b)
