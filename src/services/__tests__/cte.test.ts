import { parseCte } from '../cte';

const CTE = `<?xml version="1.0" encoding="UTF-8"?>
<cteProc xmlns="http://www.portalfiscal.inf.br/cte">
  <CTe><infCte Id="CTe35260912345678000199570010000012341000012349" versao="3.00">
    <ide>
      <nCT>1234</nCT>
      <dhEmi>2026-09-20T10:15:00-03:00</dhEmi>
      <xMunIni>Sao Paulo</xMunIni><UFIni>SP</UFIni>
      <xMunFim>Curitiba</xMunFim><UFFim>PR</UFFim>
    </ide>
    <vPrest><vTPrest>5100.00</vTPrest><vRec>5100.00</vRec></vPrest>
    <infCarga><proPred>Bebidas</proPred></infCarga>
    <infCTeNorm><infModal><rodo><veic><placa>RTK2F19</placa></veic></rodo></infModal></infCTeNorm>
    <compl><xObs>dist=408</xObs></compl>
    <dist>408</dist>
  </infCte></CTe>
</cteProc>`;

describe('parseCte', () => {
  it('extrai os campos principais de um CT-e', () => {
    const d = parseCte(CTE)!;
    expect(d).not.toBeNull();
    expect(d.kind).toBe('cte');
    expect(d.numero).toBe('1234');
    expect(d.date).toBe('2026-09-20');
    expect(d.origin).toBe('Sao Paulo/SP');
    expect(d.destination).toBe('Curitiba/PR');
    expect(d.freightValue).toBeCloseTo(5100, 2);
    expect(d.distanceKm).toBe(408);
    expect(d.cargo).toBe('Bebidas');
    expect(d.plate).toBe('RTK2F19');
    expect(d.chave).toBe('35260912345678000199570010000012341000012349');
  });

  it('funciona com prefixo de namespace nas tags', () => {
    const xml = `<cte:CTe><cte:ide><cte:nCT>7</cte:nCT><cte:xMunIni>Bauru</cte:xMunIni><cte:UFIni>SP</cte:UFIni></cte:ide><cte:vPrest><cte:vTPrest>1200.50</cte:vTPrest></cte:vPrest></cte:CTe>`;
    const d = parseCte(xml)!;
    expect(d.numero).toBe('7');
    expect(d.origin).toBe('Bauru/SP');
    expect(d.freightValue).toBeCloseTo(1200.5, 2);
  });

  it('reconhece MDF-e', () => {
    const xml = `<MDFe><infMDFe Id="MDFe3526091234567800019958001000001234100001234"><ide><nMDF>55</nMDF><dhEmi>2026-09-22T08:00:00-03:00</dhEmi></ide></infMDFe></MDFe>`;
    const d = parseCte(xml)!;
    expect(d.kind).toBe('mdfe');
    expect(d.numero).toBe('55');
    expect(d.date).toBe('2026-09-22');
  });

  it('devolve null para conteúdo que não é documento de transporte', () => {
    expect(parseCte('')).toBeNull();
    expect(parseCte('<html><body>oi</body></html>')).toBeNull();
    expect(parseCte('texto qualquer sem xml')).toBeNull();
  });
});
