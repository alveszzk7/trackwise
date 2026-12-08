const { test } = require('node:test');
const assert = require('node:assert');
const { _test: { makeTempPassword, canReset } } = require('./members');

test('senha provisória: forte o bastante e sem caracteres ambíguos', () => {
  for (let i = 0; i < 200; i++) {
    const p = makeTempPassword();
    assert.match(p, /^Tw[A-HJ-NP-Z][a-hj-km-np-z]{3}[2-9]{4}$/);
  }
});

test('só admin e gestor ativos geram senha; gestor não mexe em admin', () => {
  assert.strictEqual(canReset('admin', true, 'operador'), null);
  assert.strictEqual(canReset('admin', true, 'admin'), null);
  assert.strictEqual(canReset('gestor', true, 'financeiro'), null);
  assert.ok(canReset('gestor', true, 'admin'));
  assert.ok(canReset('financeiro', true, 'operador'));
  assert.ok(canReset('operador', true, 'operador'));
  assert.ok(canReset('admin', false, 'operador'));
  assert.ok(canReset('admin', true, null));
  assert.ok(canReset(null, null, 'operador'));
});
