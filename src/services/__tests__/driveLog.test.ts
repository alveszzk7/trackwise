import {
  initialDriveState, startDriving, pauseDriving, endJourney, continuousMs, remainingMs,
  todayMs, driveStatus, warningTimes, restDoneMs, fmtDuration, DRIVE_LIMIT_MS,
} from '../driveLog';

const MIN = 60 * 1000;
const H = 60 * MIN;
const T0 = new Date(2026, 9, 23, 6, 0, 0).getTime(); // 06:00 local

describe('direção contínua (Lei 13.103)', () => {
  it('conta o tempo dirigindo e o que falta para 5h30', () => {
    const s = startDriving(initialDriveState(T0), T0);
    expect(continuousMs(s, T0 + 2 * H)).toBe(2 * H);
    expect(remainingMs(s, T0 + 2 * H)).toBe(3.5 * H);
  });

  it('pausa curta (< 15 min) não conta como descanso: o tempo continua somando', () => {
    let s = startDriving(initialDriveState(T0), T0);
    s = pauseDriving(s, T0 + 3 * H);
    s = startDriving(s, T0 + 3 * H + 10 * MIN); // 10 min parado
    expect(continuousMs(s, T0 + 3 * H + 10 * MIN)).toBe(3 * H);
    expect(restDoneMs(s, T0 + 3 * H + 10 * MIN)).toBe(0);
  });

  it('30 min de descanso zera o contador', () => {
    let s = startDriving(initialDriveState(T0), T0);
    s = pauseDriving(s, T0 + 4 * H);
    s = startDriving(s, T0 + 4 * H + 30 * MIN);
    expect(continuousMs(s, T0 + 4 * H + 30 * MIN)).toBe(0);
  });

  it('descanso fracionado (15 + 15 min) também zera', () => {
    let s = startDriving(initialDriveState(T0), T0);
    s = pauseDriving(s, T0 + 2 * H);
    s = startDriving(s, T0 + 2 * H + 15 * MIN); // 1ª pausa de 15
    expect(continuousMs(s, T0 + 2 * H + 15 * MIN)).toBe(2 * H); // ainda não zerou
    s = pauseDriving(s, T0 + 4 * H + 15 * MIN);
    s = startDriving(s, T0 + 4 * H + 30 * MIN); // 2ª pausa de 15 -> total 30
    expect(continuousMs(s, T0 + 4 * H + 30 * MIN)).toBe(0);
  });

  it('o total do dia continua somando mesmo depois do descanso', () => {
    let s = startDriving(initialDriveState(T0), T0);
    s = pauseDriving(s, T0 + 4 * H);
    s = startDriving(s, T0 + 4 * H + 30 * MIN);
    expect(todayMs(s, T0 + 5 * H + 30 * MIN)).toBe(5 * H);
  });

  it('o total do dia zera quando vira o dia', () => {
    let s = startDriving(initialDriveState(T0), T0);
    s = endJourney(s, T0 + 3 * H);
    const amanha = T0 + 24 * H;
    expect(todayMs(s, amanha)).toBe(0);
  });
});

describe('situação e avisos', () => {
  it('fica em atenção nos últimos 30 min, urgente nos 15 e limite ao passar', () => {
    const s = startDriving(initialDriveState(T0), T0);
    expect(driveStatus(s, T0 + 4 * H)).toBe('ok');
    expect(driveStatus(s, T0 + 5 * H + 5 * MIN)).toBe('atencao');
    expect(driveStatus(s, T0 + 5 * H + 20 * MIN)).toBe('urgente');
    expect(driveStatus(s, T0 + DRIVE_LIMIT_MS + MIN)).toBe('limite');
  });

  it('em pausa ou fora de jornada a situação é ok', () => {
    let s = startDriving(initialDriveState(T0), T0);
    s = pauseDriving(s, T0 + 5.4 * H);
    expect(driveStatus(s, T0 + 6 * H)).toBe('ok');
  });

  it('agenda os 3 avisos: 5h00, 5h15 e 5h30', () => {
    const s = startDriving(initialDriveState(T0), T0);
    const w = warningTimes(s, T0);
    expect(w.map((x) => (x.at - T0) / MIN)).toEqual([300, 315, 330]);
    expect(w.map((x) => x.minutesLeft)).toEqual([30, 15, 0]);
  });

  it('ao retomar depois de 3h, os avisos consideram o tempo já dirigido', () => {
    let s = startDriving(initialDriveState(T0), T0);
    s = pauseDriving(s, T0 + 3 * H);
    const back = T0 + 3 * H + 10 * MIN; // pausa curta, não zerou
    s = startDriving(s, back);
    expect(warningTimes(s, back).map((x) => (x.at - back) / MIN)).toEqual([120, 135, 150]);
  });

  it('não agenda aviso que já passou nem fora de direção', () => {
    const s = startDriving(initialDriveState(T0), T0);
    expect(warningTimes(s, T0 + 5 * H + 20 * MIN).map((x) => x.minutesLeft)).toEqual([0]);
    expect(warningTimes(pauseDriving(s, T0 + H), T0 + H)).toEqual([]);
  });
});

describe('fmtDuration', () => {
  it('formata horas e minutos', () => {
    expect(fmtDuration(35 * MIN)).toBe('35 min');
    expect(fmtDuration(4 * H + 12 * MIN)).toBe('4h12');
    expect(fmtDuration(-5)).toBe('0 min');
  });
});
