// Formato de cada ingrediente no desenho visto de cima. Quem não está aqui vira cubo.
const familias: Record<string, string[]> = {
  curva: ['camarao', 'repolho', 'broto', 'cebolaCaramelizada'],
  aro: ['cebolaRoxa'],
  fatia: ['abacate'],
  disco: ['pepino', 'sunomono', 'chipsBatata'],
  bola: [
    'edamame', 'ervilhaWasabi', 'milhoCrocante', 'milhoVerde', 'graoBico', 'amendoim',
    'uva', 'amendoas', 'castanhas',
  ],
  tira: [
    'cenoura', 'salmaoSkin', 'alga', 'crispyAlho', 'crispyBatata', 'tomateSeco', 'kani',
    'miniHarumaki', 'crispyCouve',
  ],
  bolinho: [
    'bolinhoSalmao', 'bolinhoRecheado', 'bolinhoAtum', 'kaniEmpanado', 'camaraoEmpanado', 'frangoEmpanado',
    'salmaoEmpanado', 'pururuca', 'brocolis', 'cogumelos', 'shimeji',
  ],
  metade: ['tomateCereja', 'ovoCodorna', 'morango'],
}

export const formaDe = (id: string) =>
  Object.keys(familias).find((familia) => familias[familia].includes(id)) ?? 'cubo'
