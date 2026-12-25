import { passportCountries } from '../features/passport/demo';
import { spots } from './travel';

// Approximate points for the preview. Visited places come from the passport.
const locations: Record<string, [string, number, number, string][]> = {
  porto: [
    ['Ribeira',41.1405,-8.612, 'Procure a fachada mais colorida da margem do Douro.'],
    ['Ponte Dom Luís I',41.14,-8.609, 'Enquadre a ponte entre as casas da Ribeira.'],
    ['Sé do Porto',41.143,-8.611, 'Observe a cidade a partir do terreiro da Sé.'],
    ['Livraria Lello',41.147,-8.614, 'Repare nas curvas da escadaria.'],
    ['Torre dos Clérigos',41.146,-8.614, 'Procure a torre por entre os telhados.'],
    ['São Bento',41.145,-8.61, 'Escolha uma cena nos painéis de azulejos.'],
    ['Casa da Música',41.158,-8.63, 'Contorne o edifício para descobrir novos ângulos.'],
    ['Mercado do Bolhão',41.149,-8.607, 'Que produto da região você levaria para casa?'],
    ['Palácio da Bolsa',41.141,-8.615, 'Procure os detalhes dourados do Salão Árabe.'],
    ['Jardins do Palácio de Cristal',41.148,-8.626, 'Encontre uma janela de verde sobre o Douro.'],
  ],
  paris: [
    ['Torre Eiffel',48.858,2.294, 'Procure um ângulo em que a torre apareça entre as árvores.'],
    ['Louvre',48.861,2.336, 'Compare o vidro da pirâmide com a pedra do palácio.'],
    ['Notre-Dame',48.853,2.35, 'Procure as figuras esculpidas nos portais.'],
    ['Arco do Triunfo',48.874,2.295, 'Repare nos relevos dos pilares.'],
    ['Sacré-Cœur',48.887,2.343, 'Descubra os telhados de Paris do alto de Montmartre.'],
    ['Museu de Orsay',48.86,2.326, 'Procure o grande relógio da antiga estação.'],
    ['Jardim de Luxemburgo',48.846,2.337, 'Escolha uma cadeira à beira do lago.'],
    ['Panteão',48.846,2.346, 'Observe as colunas que emolduram a entrada.'],
    ['Pont Neuf',48.857,2.341, 'Procure a ponta da ilha entre os braços do Sena.'],
    ['Ópera Garnier',48.872,2.332, 'Descubra os detalhes dourados da fachada.'],
    ['Sainte-Chapelle',48.855,2.345, 'Acompanhe as histórias contadas pelos vitrais.'],
    ['Place des Vosges',48.855,2.366, 'Passeie por baixo das arcadas de tijolos.'],
  ],
  nice: [
    ['Praça Masséna',43.697,7.27, 'Siga o desenho em preto e branco do chão.'],
    ['Cours Saleya',43.696,7.276, 'Procure a sua cor favorita entre as bancas.'],
    ['Porto de Nice',43.695,7.286, 'Observe os barcos diante das fachadas coloridas.'],
    ['Colina do Castelo',43.695,7.28, 'Veja a curva da praia do alto da colina.'],
    ['Museu Matisse',43.72,7.276, 'Repare no contraste da fachada vermelha com o jardim.'],
    ['Museu Chagall',43.71,7.269, 'Escolha um detalhe azul para guardar na memória.'],
    ['Praça Garibaldi',43.701,7.28, 'Descubra a praça pelas suas arcadas.'],
    ['Promenade des Anglais',43.694,7.25, 'Siga a linha do mar até o horizonte.'],
  ],
  barcelona: [
    ['Sagrada Família',41.404,2.174, 'Compare os detalhes das diferentes fachadas.'],
    ['Parque Güell',41.414,2.152, 'Procure fragmentos de cerâmica nos mosaicos.'],
    ['Casa Batlló',41.392,2.165, 'Que animal você imagina ao olhar para o telhado?'],
    ['La Pedrera',41.395,2.162, 'Siga as ondas da fachada de pedra.'],
    ['La Boqueria',41.382,2.172, 'Monte uma paleta de cores com as frutas do mercado.'],
    ['Barceloneta',41.375,2.19, 'Procure o encontro da cidade com o mar.'],
    ['Arco do Triunfo',41.391,2.181, 'Observe os relevos no tijolo vermelho.'],
    ['Catedral de Barcelona',41.384,2.176, 'Olhe para cima e descubra as torres góticas.'],
    ['Montjuïc',41.364,2.167, 'Procure o porto visto do alto.'],
    ['Praça da Catalunha',41.387,2.17, 'Escolha uma das esculturas da praça.'],
    ['Museu Picasso',41.385,2.181, 'Observe os pátios antes de entrar nas galerias.'],
    ['Parque da Ciutadella',41.388,2.187, 'Encontre a cascata entre os caminhos do parque.'],
  ],
  madrid: [
    ['Plaza Mayor',40.415,-3.708, 'Procure os afrescos por cima das arcadas.'],
    ['Puerta del Sol',40.417,-3.704, 'Encontre a placa do quilômetro zero.'],
    ['Palácio Real',40.418,-3.714, 'Observe a simetria da fachada a partir da praça.'],
    ['Museu do Prado',40.414,-3.692, 'Escolha uma pintura para recordar a visita.'],
    ['Parque do Retiro',40.415,-3.684, 'Procure os reflexos das árvores no lago.'],
    ['Templo de Debod',40.424,-3.718, 'Observe a silhueta do templo ao fim da tarde.'],
    ['Reina Sofía',40.408,-3.694, 'Repare nos elevadores de vidro da fachada.'],
    ['Gran Vía',40.42,-3.705, 'Olhe para as cúpulas no alto dos edifícios.'],
    ['Puerta de Alcalá',40.42,-3.689, 'Compare os dois lados do monumento.'],
    ['Mercado de San Miguel',40.415,-3.709, 'Escolha um petisco para provar entre as bancas.'],
  ],
};

const demoCheckIns: Partial<Record<string, string>> = {
  'Torre Eiffel': '2026-12-05T14:30:00Z',
  Ribeira: '2026-12-08T15:20:00Z',
  'Ponte Dom Luís I': '2026-12-08T16:05:00Z',
};

export const destinations = passportCountries.flatMap(country => country.cities.map(city => {
  const places = city.id === 'lisboa' ? spots : locations[city.id].map(([name, latitude, longitude, detail]) => ({
    name, coordinates: { latitude, longitude }, done: city.places.includes(name), detail,
    checkedInAt: city.places.includes(name) ? demoCheckIns[name] : undefined,
  }));
  return { ...city, country: country.name, flag: country.flag, spots: places, visitedCount: places.filter(p => p.done).length };
}));

export type Destination = typeof destinations[number];


export { spotId } from './spotId';
