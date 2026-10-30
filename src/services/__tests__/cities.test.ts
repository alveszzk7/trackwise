import { cityCount, cityFromLabel, matchCity, norm, searchCities } from '../cities';

describe('lista de cidades (IBGE)', () => {
  it('tem todos os municípios do Brasil', () => {
    expect(cityCount()).toBeGreaterThan(5560);
  });
});

describe('searchCities', () => {
  it('ignora acento e maiúscula', () => {
    expect(searchCities('sao paulo')[0].label).toBe('São Paulo, SP');
    expect(searchCities('GOIANIA')[0].label).toBe('Goiânia, GO');
  });

  it('com poucas letras, polo de frete vem antes', () => {
    expect(searchCities('santos')[0].label).toBe('Santos, SP');
    expect(searchCities('campin')[0].label).toBe('Campinas, SP');
    expect(searchCities('curit')[0].label).toBe('Curitiba, PR');
  });

  it('aceita a UF junto: "santa maria rs", "bom jesus/PI"', () => {
    expect(searchCities('santa maria rs').every((c) => c.uf === 'RS')).toBe(true);
    expect(searchCities('santa maria rs')[0].label).toBe('Santa Maria, RS');
    expect(searchCities('bom jesus/PI').every((c) => c.uf === 'PI')).toBe(true);
  });

  it('acha pelo meio do nome ("preto" → Ribeirão Preto)', () => {
    expect(searchCities('preto', 20).map((c) => c.label)).toContain('Ribeirão Preto, SP');
  });

  it('cidade recente da pessoa sobe no empate', () => {
    const sem = searchCities('santa maria', 10).map((c) => c.label);
    const com = searchCities('santa maria', 10, ['Santa Maria, RN']).map((c) => c.label);
    expect(com.indexOf('Santa Maria, RN')).toBeLessThan(sem.indexOf('Santa Maria, RN'));
  });

  it('não sugere nada com menos de 2 letras', () => {
    expect(searchCities('s')).toEqual([]);
  });
});

describe('cityFromLabel / matchCity', () => {
  it('valida o rótulo escolhido', () => {
    expect(cityFromLabel('Curitiba, PR')?.name).toBe('Curitiba');
    expect(cityFromLabel('Curitiba, SP')).toBeNull();
    expect(cityFromLabel('Cidade Inventada, SP')).toBeNull();
  });

  it('reconhece a cidade que o GPS devolve (estado por extenso ou sigla)', () => {
    expect(matchCity('Campinas', 'São Paulo')?.label).toBe('Campinas, SP');
    expect(matchCity('Itajai', 'SC')?.label).toBe('Itajaí, SC');
    expect(matchCity('Lugar Nenhum', 'SP')).toBeNull();
  });

  it('norm tira acento e pontuação', () => {
    expect(norm("  Alta Floresta D'Oeste ")).toBe("alta floresta d'oeste");
  });
});
