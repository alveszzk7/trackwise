'use strict';
const assert = require('assert');
const { crcItu, parse, buildResponse } = require('./gt06');

const hex = (s) => Buffer.from(s.replace(/\s+/g, ''), 'hex');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ok -', name); };

// Pacotes de exemplo da documentação oficial da Hinova (seção Protocolo).
const GT06_POS = '78781F12160A0A12072ACA027AC63404FE072300D80002D40A000000000000DBB8720D0A';
const HE_POS = '787840A217030E0D0026C0027AC5FF04FE06F900C80002D40A7E9D7348000000000000' +
  '02D200060584062001000100003AEF00000039086508505549963100800001DC75B00D0A';

console.log('CRC-ITU:');
test('confere o CRC do pacote de posição GT06 da doc (0xB872)', () => {
  const b = hex(GT06_POS);
  const content = b.subarray(2, b.length - 4); // LEN..serial (entra no CRC)
  assert.strictEqual(crcItu(content), 0xb872);
});
test('confere o CRC da resposta de login padrão GT06 (0xD9DC)', () => {
  // Resposta conhecida: 78 78 05 01 00 01 D9 DC 0D 0A
  assert.strictEqual(crcItu(Buffer.from([0x05, 0x01, 0x00, 0x01])), 0xd9dc);
});

console.log('buildResponse:');
test('monta a resposta de login idêntica à referência GT06', () => {
  assert.strictEqual(buildResponse(0x01, 1).toString('hex'), '787805010001d9dc0d0a');
});

console.log('parse posição GT06 (0x12):');
test('decodifica data, coordenadas (Brasil = negativas) e velocidade', () => {
  const { messages, rest } = parse(hex(GT06_POS));
  assert.strictEqual(rest.length, 0);
  assert.strictEqual(messages.length, 1);
  const m = messages[0];
  assert.strictEqual(m.type, 'position');
  assert.strictEqual(m.protocol, 0x12);
  assert.strictEqual(m.at, '2022-10-10T18:07:42.000Z');
  assert.ok(m.valid, 'fix deve ser válido');
  assert.ok(m.lat < 0 && m.lat > -24 && m.lat < -23, `lat inesperada: ${m.lat}`);
  assert.ok(m.lng < 0 && m.lng > -47 && m.lng < -46, `lng inesperada: ${m.lng}`);
  assert.strictEqual(m.speed, 0);
});

console.log('parse posição HE (0xA2):');
test('decodifica o frame estendido com data/hora correta', () => {
  const { messages } = parse(hex(HE_POS));
  assert.strictEqual(messages.length, 1);
  const m = messages[0];
  assert.strictEqual(m.type, 'position');
  assert.strictEqual(m.protocol, 0xa2);
  assert.strictEqual(m.at, '2023-03-14T13:00:38.000Z');
  assert.ok(m.lat < 0 && m.lng < 0, 'coordenadas do Brasil são negativas');
});

console.log('parse login (0x01):');
test('extrai o IMEI de um pacote de login', () => {
  // 7878 0D 01 <8 bytes IMEI BCD = 0868...> <serial 0001> <crc> 0D0A
  const imeiBcd = '0868508505549963';
  const body = '0D01' + imeiBcd + '0001';
  const crc = crcItu(hex(body));
  const frame = '7878' + body + crc.toString(16).padStart(4, '0') + '0D0A';
  const { messages } = parse(hex(frame));
  assert.strictEqual(messages[0].type, 'login');
  assert.strictEqual(messages[0].imei, '868508505549963'); // 15 dígitos, sem o zero
});

console.log('stream / framing:');
test('separa dois frames colados e guarda o pedaço incompleto', () => {
  const two = hex(GT06_POS + GT06_POS); // dois frames limpos de 36 bytes
  const r1 = parse(two);
  assert.strictEqual(r1.messages.length, 2);
  assert.strictEqual(r1.rest.length, 0);

  // corta no meio do segundo frame: primeiro sai, o resto sobra
  const partial = two.subarray(0, hex(GT06_POS).length + 10);
  const r2 = parse(partial);
  assert.strictEqual(r2.messages.length, 1);
  assert.ok(r2.rest.length > 0, 'deve sobrar o frame incompleto');
});

console.log(`\n${passed} testes passaram.`);
