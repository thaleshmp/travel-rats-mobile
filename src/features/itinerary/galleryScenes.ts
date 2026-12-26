export const scenes = ['Manhã', 'Entardecer', 'Noite'];
export const galleryIndex = (index: number) => (index + scenes.length) % scenes.length;

export function landmark(name: string) {
  if (/Eiffel/.test(name)) return 'eiffel';
  if (/Ponte|Pont Neuf/.test(name)) return 'bridge';
  if (/Louvre/.test(name)) return 'pyramid';
  if (/Belém|Castelo de|Debod/.test(name)) return 'fort';
  if (/Torre|Elevador/.test(name)) return 'tower';
  if (/Arco|Rua Augusta|Alcalá|Comércio/.test(name)) return 'arch';
  if (/Jard|Parque|Colina|Montjuïc|Miradouro/.test(name)) return 'park';
  if (/Sé |Notre|Catedral|Sacré|Sagrada|Chapelle|Mosteiro/.test(name)) return 'church';
  if (/Praça|Plaza|Ribeira|Porto de|Gran Vía|Puerta|Promenade|Barceloneta|Place|Feira|Cours/.test(name)) return 'town';
  return 'palace';
}
