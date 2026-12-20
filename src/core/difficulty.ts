/** Ordered from the teaching opponent to tournament practice. Only the
 * opponent's delayed observations and decisions vary. No stats change. */
export const levels = [
  { name: ['Novice', 'Iniciado'], reaction: 34, skill: 0.06, pause: 25 },
  { name: ['Student', 'Estudiante'], reaction: 24, skill: 0.17, pause: 16 },
  { name: ['Scholar', 'Erudito'], reaction: 18, skill: 0.34, pause: 10 },
  { name: ['Master', 'Maestro'], reaction: 13, skill: 0.52, pause: 6 },
  { name: ['Philosopher', 'Filósofo'], reaction: 9, skill: 0.71, pause: 3 },
  { name: ['Übermensch', 'Übermensch'], reaction: 6, skill: 0.84, pause: 1 },
  { name: ['Abyss', 'Abismo'], reaction: 4, skill: 0.95, pause: 0 },
] as const
export const ranks = levels.map((r) => r.name[0])
export const reaction = levels.map((r) => r.reaction)
export function opponentLevel(selected: number, streak?: number) {
  return Math.min(levels.length - 1, selected + Math.floor((streak || 0) / 5))
}
