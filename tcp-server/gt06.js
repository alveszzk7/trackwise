'use strict';
/**
 * Decodificador do protocolo GT06 / Hinova HE (usado pelo HE-214W).
 *
 * Formato do frame (start 0x7878, 1 byte de tamanho):
 *   7878 | LEN | <protocolo(1) ... serial(2)> | CRC(2) | 0D0A
 * LEN conta do protocolo até o CRC (INCLUI os 2 bytes de CRC). Ou seja, o
 * conteúdo "protocolo..serial" tem (LEN - 2) bytes e o frame inteiro mede
 * (LEN + 5) bytes no formato 0x7878.
 *
 * Tipos que nos interessam:
 *   0x01 login  -> traz o IMEI; o servidor precisa RESPONDER (ack)
 *   0x12 / 0x22 posição GPS (GT06)
 *   0xA2        posição estendida (HE)
 *   0x13        heartbeat -> precisa RESPONDER (ack)
 *   0x16        alarme (também carrega posição)
 *
 * Referência de sinal (lat/lng) e validade: convenção GT06 (igual Traccar).
 */

const START = 0x7878;
const START_EXT = 0x7979; // frames com 2 bytes de tamanho
const STOP = 0x0d0a;

/** CRC-ITU (CRC16/X25) — igual ao usado pelo GT06. */
function crcItu(buf) {
  let fcs = 0xffff;
  for (const b of buf) {
    fcs ^= b;
    for (let i = 0; i < 8; i++) {
      fcs = fcs & 1 ? (fcs >> 1) ^ 0x8408 : fcs >> 1;
    }
  }
  return (~fcs) & 0xffff;
}

const POSITION_TYPES = new Set([0x12, 0x22, 0x16, 0xa0, 0xa2]);

/** Decodifica os campos de GPS comuns a partir do início do conteúdo (após o protocolo). */
function decodeGps(payload) {
  // payload começa logo após o byte de protocolo.
  const y = payload[0], mo = payload[1], d = payload[2], h = payload[3], mi = payload[4], s = payload[5];
  const at = new Date(Date.UTC(2000 + y, (mo || 1) - 1, d, h, mi, s)).toISOString();

  const satellites = payload[6] & 0x0f;
  let lat = payload.readUInt32BE(7) / 1800000;
  let lng = payload.readUInt32BE(11) / 1800000;
  const speed = payload[15];
  const flags = payload.readUInt16BE(16);

  const valid = ((flags >> 12) & 1) === 1;
  if (((flags >> 10) & 1) === 0) lat = -lat; // bit10 = Norte; sem ele, Sul
  if (((flags >> 11) & 1) === 1) lng = -lng; // bit11 = Oeste -> negativo
  const course = flags & 0x03ff;

  return { at, satellites, lat, lng, speed, course, valid };
}

/** IMEI do pacote de login (8 bytes BCD -> 16 dígitos; IMEI real = 15, tira o zero à esquerda). */
function decodeImei(payload) {
  let hex = '';
  for (let i = 0; i < 8; i++) hex += payload[i].toString(16).padStart(2, '0');
  return hex.length === 16 && hex[0] === '0' ? hex.slice(1) : hex;
}

/**
 * Extrai frames completos de um buffer acumulado. Devolve { messages, rest }
 * onde `rest` é o pedaço incompleto que sobra para o próximo chunk.
 */
function parse(buffer) {
  const messages = [];
  let off = 0;

  while (off + 5 <= buffer.length) {
    const start = buffer.readUInt16BE(off);
    let len, headerLen;
    if (start === START) {
      len = buffer[off + 2];
      headerLen = 3;
    } else if (start === START_EXT) {
      len = buffer.readUInt16BE(off + 2);
      headerLen = 4;
    } else {
      off += 1; // dessincronizou: anda 1 byte e procura o próximo start
      continue;
    }

    // LEN inclui o CRC (2 bytes). Frame = header + LEN + stop(2).
    const total = headerLen + len + 2;
    if (off + total > buffer.length) break; // frame incompleto: espera mais dados
    if (len < 3) { off += 1; continue; } // LEN mínimo = protocolo(1)+crc(2)

    const contentLen = len - 2; // protocolo..serial (sem o CRC)
    const protocol = buffer[off + headerLen];
    const content = buffer.subarray(off + headerLen, off + headerLen + contentLen);
    const serial = contentLen >= 2 ? buffer.readUInt16BE(off + headerLen + contentLen - 2) : 0;
    const payload = content.subarray(1); // após o byte de protocolo

    const msg = { protocol, serial, raw: buffer.subarray(off, off + total) };
    try {
      if (protocol === 0x01) {
        msg.type = 'login';
        msg.imei = decodeImei(payload);
      } else if (POSITION_TYPES.has(protocol)) {
        msg.type = 'position';
        Object.assign(msg, decodeGps(payload));
      } else if (protocol === 0x13 || protocol === 0x23) {
        msg.type = 'heartbeat';
      } else {
        msg.type = 'other';
      }
    } catch {
      msg.type = 'malformed';
    }
    messages.push(msg);
    off += total;
  }

  return { messages, rest: buffer.subarray(off) };
}

/** Monta a resposta (ack) que o aparelho espera para login/heartbeat. */
function buildResponse(protocol, serial) {
  const body = Buffer.from([0x05, protocol, (serial >> 8) & 0xff, serial & 0xff]);
  const crc = crcItu(body);
  return Buffer.concat([
    Buffer.from([0x78, 0x78]),
    body,
    Buffer.from([(crc >> 8) & 0xff, crc & 0xff, 0x0d, 0x0a]),
  ]);
}

module.exports = { crcItu, parse, buildResponse, decodeGps, decodeImei, START, STOP };
