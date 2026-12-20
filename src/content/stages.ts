import type { Pair } from './roster'
export type Stage = { id: number; title: Pair; air: string; weather: string; color: string }
export const stages: Stage[] = []
function arena(id: number, name: Pair, air: string, weather: string, color: string) {
  stages.push({ id, title: name, air, weather, color })
}
arena(0, ['Agora of Athens', 'Ágora de Atenas'], 'crowd', 'embers', '#ffb869')
arena(1, ["Plato's Cave", 'Caverna de Platón'], 'fire', 'cave', '#7be8ff')
arena(10, ['Industrial London', 'Londres industrial'], 'machinery', 'smoke', '#ff7e56')
arena(11, ['Sils Maria', 'Sils Maria'], 'wind', 'storm', '#89caff')
arena(26, ['The Eternal Agora', 'El Ágora eterna'], 'water', 'stars', '#ffdd90')
arena(2, ['Lyceum gardens', 'Jardines del Liceo'], 'water', 'leaf', '#d1d957')
arena(3, ['Streets of Corinth', 'Calles de Corinto'], 'crowd', 'embers', '#ffca6c')
arena(4, ['The winter study', 'Estudio de invierno'], 'fire', 'dust', '#d99b61')
arena(5, ['Lens workshop · The Hague', 'Taller de lentes · La Haya'], 'machinery', 'dust', '#99e8d0')
arena(6, ['Edinburgh · Old Town', 'Edimburgo · Ciudad vieja'], 'wind', 'smoke', '#c19686')
arena(7, ['Königsberg in snow', 'Königsberg bajo la nieve'], 'wind', 'snow', '#f2f6ff')
arena(8, ['Alpine forest', 'Bosque alpino'], 'water', 'leaf', '#b7d35a')
arena(9, ['Berlin in the storm', 'Berlín en la tormenta'], 'rain', 'storm', '#a99df0')
arena(12, ['Frankfurt in rain', 'Fráncfort bajo la lluvia'], 'rain', 'rain', '#779baf')
arena(13, ['Copenhagen by night', 'Copenhague nocturna'], 'water', 'stars', '#9cc5f0')
arena(14, ['Academy of Lu', 'Academia de Lu'], 'crowd', 'leaf', '#ff9d77')
arena(15, ['Cloud mountains', 'Montañas entre nubes'], 'water', 'leaf', '#9ce2cb')
arena(16, ['Left Bank café', 'Café de la orilla izquierda'], 'crowd', 'dust', '#c87d69')
arena(17, ['Paris · The Seine', 'París · El Sena'], 'water', 'leaf', '#ffc17f')
arena(18, ['The Panopticon', 'El Panóptico'], 'machinery', 'dust', '#85c7cf')
arena(19, ['Ljubljana cinema', 'Cine de Liubliana'], 'wind', 'dust', '#ffc099')
arena(20, ['The Manchester mill', 'Fábrica de Mánchester'], 'machinery', 'smoke', '#ffae59')
arena(21, ['The hall of intervals', 'Sala de los intervalos'], 'wind', 'stars', '#ffe391')
arena(22, ['Ephesus · River of fire', 'Éfeso · Río de fuego'], 'fire', 'embers', '#ff9b45')
arena(23, ['Gate of Elea', 'Puerta de Elea'], 'wind', 'stars', '#c2afff')
arena(24, ['Florence at dusk', 'Florencia al anochecer'], 'crowd', 'leaf', '#f2a863')
arena(25, ['The end of meaning', 'El fin del sentido'], 'wind', 'stars', '#f57bd0')
stages.sort((a, b) => a.id - b.id)
export function stage(id: number) {
  return stages.find((x) => x.id === id)!
}
