const test = require('node:test');
const assert = require('node:assert/strict');
const { list } = require('../lib/orders');
const { normalizeDateKey } = require('../lib/dates');
const { recordSettlement } = require('../lib/ledger');

function orderDates(filters) {
  const db = {
    orders: [
      { id: 3, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 1, date: '28/12/2021' }
    ]
  };

  return list(db, filters).map(order => order.date);
}

function customerDb() {
  return {
    customers: [{
      id: 1,
      name: 'Test Customer',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    settlements: [],
    nextSettlementId: 1
  };
}

test('CURRENT BEHAVIOUR: order sort compares day-first strings', () => {
  assert.deepEqual(orderDates(), ['30/01/2022', '28/12/2021', '15/03/2022']);
});

test('CURRENT BEHAVIOUR: ISO from and to filters compare day-first strings', () => {
  assert.deepEqual(orderDates({ from: '2022-02-01' }), [
    '30/01/2022', '28/12/2021', '15/03/2022'
  ]);
  assert.deepEqual(orderDates({ to: '2022-02-28' }), ['15/03/2022']);
  assert.deepEqual(
    orderDates({ from: '2022-02-01', to: '2022-02-28' }),
    ['15/03/2022']
  );
});

test('CURRENT BEHAVIOUR: normalizeDateKey returns day-first keys', () => {
  assert.equal(normalizeDateKey(' 2022-03-15 '), '15/03/2022');
  assert.equal(normalizeDateKey(' 30/01/2022 '), '30/01/2022');
  assert.equal(normalizeDateKey('2021-12-28'), '28/12/2021');
  assert.equal(normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement reduces the balance', () => {
  const db = customerDb();
  const result = recordSettlement(db, 1, 500);

  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.deepEqual(db.settlements, [result.settlement]);
});

test('CURRENT BEHAVIOUR: string settlement concatenates the settled total', () => {
  const db = customerDb();
  const result = recordSettlement(db, 1, '500');

  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, '1200500');
  assert.equal(db.customers[0].balance, -1198067.99);
  assert.equal(result.settlement.amount, 500);
  assert.deepEqual(db.settlements, [result.settlement]);
});

test('CURRENT BEHAVIOUR: zero and negative settlements leave the ledger unchanged', () => {
  for (const amount of [0, -500]) {
    const db = customerDb();
    const result = recordSettlement(db, 1, amount);

    assert.deepEqual(result, {
      ok: false,
      error: 'Settlement amount must be greater than zero'
    });
    assert.deepEqual(db, customerDb());
  }
});

test('CURRENT BEHAVIOUR: non-numeric settlement text is accepted', () => {
  const db = customerDb();
  const result = recordSettlement(db, 1, 'invalid');

  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, '1200invalid');
  assert.equal(db.customers[0].balance, NaN);
  assert.equal(result.settlement.amount, NaN);
  assert.deepEqual(db.settlements, [result.settlement]);
});
