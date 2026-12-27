// ВОЛАНД - СТРАНИЦА 20. МАГАЗИН USDC, SOLANA DEVNET. Версия 2.
// Страница только показывает товары и просит Phantom подписать перевод.
// Цены, заказы, проверка транзакции и начисление золота - только здесь, на сервере.
// Клиент не может сам себе начислить золото: сервер сам спрашивает Solana RPC,
// смотрит, что USDC реально пришли на кошелёк магазина, и что в транзакции
// есть уникальный reference именно этого заказа. Одна подпись = один заказ.
//
// Кошелёк магазина вписан. Это публичный адрес второго аккаунта Phantom.
// Никогда не вставляй сюда seed-фразу или приватный ключ, только адрес.
// Пасс: Premium 5 USDC, Elite 10 USDC, апгрейд Premium -> Elite доплата 5 USDC.
// Ранг пишется в активный сейв: active.passTierBySeason[сезон] = 'premium' | 'elite'.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const http = require('http');

const SHOP_WALLET = process.env.VOLAND_SHOP_WALLET || 'APhMBr9E4FpNHzDdDeYnrp3ABfMWNfMfTEkX4VVBRrED';
const CLUSTER = 'devnet';
const RPC_URL = process.env.VOLAND_SOLANA_RPC || 'https://api.devnet.solana.com';
// Официальный USDC Circle в Solana Devnet, 6 знаков после запятой.
const USDC_MINT = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
const USDC_DECIMALS = 6;
const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const ORDER_TTL_MS = 15 * 60 * 1000;
// Оплату принимаем и немного после истечения заказа, чтобы деньги не потерялись,
// если игрок подтвердил перевод в Phantom с опозданием. Reference всё равно уникален.
const ORDER_ACCEPT_MS = 24 * 60 * 60 * 1000;

const PRODUCTS = [
  {
    id: 'test_gold_100',
    titleRu: 'ТЕСТ: 100 ЗОЛОТА',
    titleEn: 'TEST: 100 GOLD',
    descRu: 'Маленькая проверка всей цепочки оплаты',
    descEn: 'Small end-to-end payment test',
    priceRaw: '100000', // 0.10 USDC
    gold: 100,
    resources: {}
  },
  {
    id: 'gold_1000',
    titleRu: '1 000 ЗОЛОТА',
    titleEn: '1,000 GOLD',
    descRu: 'Мешок золота в активный сейв',
    descEn: 'A bag of gold for the active save',
    priceRaw: '1000000', // 1.00 USDC
    gold: 1000,
    resources: {}
  },
  {
    id: 'gold_5500',
    titleRu: '5 500 ЗОЛОТА',
    titleEn: '5,500 GOLD',
    descRu: 'Большой мешок, плюс 500 бонусом',
    descEn: 'Large bag, 500 bonus included',
    priceRaw: '5000000', // 5.00 USDC
    gold: 5500,
    resources: {}
  },
  {
    id: 'resource_pack_1',
    titleRu: 'НАБОР РЕСУРСОВ',
    titleEn: 'RESOURCE PACK',
    descRu: 'Кварц, дерево и камень по 10, эссенция 5',
    descEn: 'Quartz, wood and stone x10, essence x5',
    priceRaw: '2000000', // 2.00 USDC
    gold: 0,
    resources: { quartz: 10, wood: 10, stone: 10, essence: 5 }
  },
  {
    id: 'pass_premium',
    titleRu: 'ПРЕМИУМ-ПАСС',
    titleEn: 'PREMIUM PASS',
    descRu: 'Ряд премиум-наград x2 на текущий сезон. Награды за уже открытые уровни можно забрать сразу на page13',
    descEn: 'Premium reward row x2 for the current season. Rewards for already unlocked levels can be claimed at once on page13',
    priceRaw: '5000000', // 5.00 USDC
    gold: 0,
    resources: {},
    passTier: 'premium'
  },
  {
    id: 'pass_elite',
    titleRu: 'ЭЛИТ-ПАСС',
    titleEn: 'ELITE PASS',
    descRu: 'Ряды премиум x2 и элит x3 на текущий сезон. Премиум включён, награды за открытые уровни доступны сразу',
    descEn: 'Premium x2 and elite x3 reward rows for the current season. Premium included, unlocked level rewards available at once',
    priceRaw: '10000000', // 10.00 USDC
    gold: 0,
    resources: {},
    passTier: 'elite'
  }
];

const DATA_DIR = path.join(__dirname, '..', 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'shop-orders.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function base58Encode(buffer) {
  let zeros = 0;
  while (zeros < buffer.length && buffer[zeros] === 0) zeros++;
  let n = 0n;
  for (const byte of buffer) n = (n << 8n) + BigInt(byte);
  let out = '';
  while (n > 0n) {
    const mod = Number(n % 58n);
    out = BASE58_ALPHABET[mod] + out;
    n = n / 58n;
  }
  return '1'.repeat(zeros) + out;
}

function base58Decode(str) {
  if (typeof str !== 'string' || !str) return null;
  let n = 0n;
  for (const ch of str) {
    const idx = BASE58_ALPHABET.indexOf(ch);
    if (idx === -1) return null;
    n = n * 58n + BigInt(idx);
  }
  let zeros = 0;
  while (zeros < str.length && str[zeros] === '1') zeros++;
  const bytes = [];
  while (n > 0n) {
    bytes.unshift(Number(n & 255n));
    n = n >> 8n;
  }
  return Buffer.concat([Buffer.alloc(zeros), Buffer.from(bytes)]);
}

function isValidPublicKey(str) {
  const decoded = base58Decode(str);
  return !!decoded && decoded.length === 32;
}

function isValidSignature(str) {
  const decoded = base58Decode(str);
  return !!decoded && decoded.length === 64;
}

function shopConfigured() {
  return isValidPublicKey(SHOP_WALLET);
}

function formatUsdc(raw) {
  const value = BigInt(raw);
  const whole = value / 1000000n;
  const frac = String(value % 1000000n).padStart(6, '0').replace(/0+$/, '');
  return frac ? whole.toString() + '.' + frac : whole.toString();
}

function publicProduct(product) {
  return {
    id: product.id,
    titleRu: product.titleRu,
    titleEn: product.titleEn,
    descRu: product.descRu,
    descEn: product.descEn,
    priceRaw: product.priceRaw,
    priceUsdc: formatUsdc(product.priceRaw),
    gold: product.gold,
    resources: product.resources,
    passTier: product.passTier || '',
    owned: !!product.owned,
    disabled: !!product.disabled
  };
}

// Номер сезона считается так же, как в server/page13.js: сезон = 2 месяца,
// сезон 1 = ноябрь-декабрь 2026.
function getCurrentSeasonNum(nowDate) {
  const now = nowDate || new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const startMonth = Math.floor(m / 2) * 2;
  if (y === 2026 && startMonth === 10) return 1;
  const seasonNum = 1 + ((y - 2026) * 6 + (startMonth / 2 - 5));
  return seasonNum < 1 ? 1 : seasonNum;
}

function getPassTier(active, seasonNum) {
  const map = active && active.passTierBySeason;
  const tier = map && map[String(seasonNum)];
  return (tier === 'premium' || tier === 'elite') ? tier : 'free';
}

function passTierRank(tier) {
  if (tier === 'elite') return 2;
  if (tier === 'premium') return 1;
  return 0;
}

// Цена и доступность пасса зависят от уже купленного ранга:
// нет пасса: Premium 5, Elite 10. Есть Premium: Elite = апгрейд за доплату 5.
// Есть Elite: оба товара куплены и выключены.
function productForUser(product, active) {
  const view = Object.assign({}, product, { resources: Object.assign({}, product.resources || {}) });
  if (!product.passTier) return view;
  const seasonNum = getCurrentSeasonNum();
  const ownedTier = getPassTier(active, seasonNum);
  view.passSeason = seasonNum;
  if (product.passTier === 'premium' && passTierRank(ownedTier) >= 1) {
    view.owned = true;
    view.disabled = true;
    view.descRu = 'Уже куплен на текущий сезон. Награды забирай на page13';
    view.descEn = 'Already bought for the current season. Claim rewards on page13';
  }
  if (product.passTier === 'elite' && ownedTier === 'elite') {
    view.owned = true;
    view.disabled = true;
    view.descRu = 'Уже куплен на текущий сезон. Премиум включён, награды забирай на page13';
    view.descEn = 'Already bought for the current season. Premium included, claim rewards on page13';
  } else if (product.passTier === 'elite' && ownedTier === 'premium') {
    view.priceRaw = '5000000'; // апгрейд: доплата 5 USDC вместо полных 10
    view.titleRu = 'ЭЛИТ-ПАСС • АПГРЕЙД';
    view.titleEn = 'ELITE PASS • UPGRADE';
    view.descRu = 'Доплата с премиума до элита на текущий сезон. Добавляется ряд элит-наград x3';
    view.descEn = 'Upgrade from premium to elite for the current season. Adds the elite x3 reward row';
  }
  return view;
}

function productsForUser(active) {
  return PRODUCTS.map((product) => productForUser(product, active));
}

function readJson(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, 'utf8');
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function writeJsonAtomic(file, value) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = file + '.tmp-' + process.pid + '-' + Date.now();
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
}

function loadOrders() {
  const data = readJson(ORDERS_FILE, { orders: [] });
  if (!data || !Array.isArray(data.orders)) return { orders: [] };
  return data;
}

function saveOrders(data) {
  writeJsonAtomic(ORDERS_FILE, data);
}

// Магазин проверяет токен строго сам, даже если остальные страницы пока в тестовом режиме.
// Иначе любой мог бы создать заказ от чужого имени.
function tokenMatches(expectedToken, token) {
  if (!expectedToken || !token) return false;
  const expected = Buffer.from(String(expectedToken));
  const given = Buffer.from(String(token));
  if (expected.length !== given.length) return false;
  return crypto.timingSafeEqual(expected, given);
}

function checkShopToken(username, token) {
  if (!username || !token) return false;
  const users = readJson(USERS_FILE, {});
  const user = users[username];
  return !!user && tokenMatches(user.token, token);
}

// На старых страницах в user иногда лежит имя героя, а не логин.
// Токен всё равно проверяем строго: по нему находим настоящий аккаунт,
// а переданное имя должно совпасть с логином или именем героя этого аккаунта.
function resolveShopUser(username, token, helpers) {
  if (!username || !token) return '';
  if (checkShopToken(username, token)) return username;
  const users = readJson(USERS_FILE, {});
  for (const login of Object.keys(users)) {
    if (!tokenMatches(users[login] && users[login].token, token)) continue;
    try {
      const userData = helpers.battleGetUserData(login);
      const holder = userData && (userData.data || userData);
      const saves = holder && Array.isArray(holder.saves) ? holder.saves : [];
      if (saves.some((save) => save && save.name === username)) return login;
    } catch (e) {}
  }
  return '';
}

function getActiveContext(username, helpers) {
  const userData = helpers.battleGetUserData(username);
  if (!userData) return null;
  const active = helpers.battleGetActiveSave(userData);
  if (!active) return null;
  return { userData, active };
}

function publicOrder(order) {
  if (!order) return null;
  return {
    id: order.id,
    productId: order.productId,
    status: order.status,
    priceRaw: order.priceRaw,
    priceUsdc: formatUsdc(order.priceRaw),
    reference: order.reference,
    createdAt: order.createdAt,
    expiresAt: order.expiresAt,
    signature: order.signature || '',
    paidAt: order.paidAt || null
  };
}

function rpcCall(method, params) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({ jsonrpc: '2.0', id: 1, method, params });
    const url = new URL(RPC_URL);
    const transport = url.protocol === 'http:' ? http : https;
    const req = transport.request({
      method: 'POST',
      hostname: url.hostname,
      port: url.port || (url.protocol === 'http:' ? 80 : 443),
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: 15000
    }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body || '{}');
          if (parsed.error) return reject(new Error(parsed.error.message || 'Solana RPC error'));
          return resolve(parsed.result);
        } catch (e) {
          return reject(new Error('Bad Solana RPC response'));
        }
      });
    });
    req.on('timeout', () => req.destroy(new Error('Solana RPC timeout')));
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function accountKeysOf(tx) {
  const message = tx && tx.transaction && tx.transaction.message;
  if (!message) return [];
  const keys = [];
  const pushKey = (key) => {
    if (!key) return;
    if (typeof key === 'string') keys.push(key);
    else if (key.pubkey) keys.push(String(key.pubkey));
  };
  (message.accountKeys || []).forEach(pushKey);
  if (message.loadedAddresses) {
    (message.loadedAddresses.writable || []).forEach(pushKey);
    (message.loadedAddresses.readonly || []).forEach(pushKey);
  }
  if (tx.meta && tx.meta.loadedAddresses) {
    (tx.meta.loadedAddresses.writable || []).forEach(pushKey);
    (tx.meta.loadedAddresses.readonly || []).forEach(pushKey);
  }
  return keys;
}

function tokenDeltas(tx) {
  const deltas = new Map();
  const add = (entry, sign) => {
    if (!entry || !entry.owner || !entry.mint || !entry.uiTokenAmount) return;
    if (entry.mint !== USDC_MINT) return;
    if (entry.programId && entry.programId !== TOKEN_PROGRAM_ID) return;
    if (entry.uiTokenAmount.decimals !== USDC_DECIMALS) return;
    const amount = BigInt(entry.uiTokenAmount.amount || '0');
    const current = deltas.get(entry.owner) || 0n;
    deltas.set(entry.owner, current + sign * amount);
  };
  const meta = tx && tx.meta;
  if (!meta) return deltas;
  (meta.preTokenBalances || []).forEach((entry) => add(entry, -1n));
  (meta.postTokenBalances || []).forEach((entry) => add(entry, 1n));
  return deltas;
}

// Чистая проверка транзакции против заказа. Отдельно от сети, чтобы можно было тестировать.
function verifyTxAgainstOrder(tx, order) {
  if (!tx) return { ok: false, pending: true, error: 'Транзакция ещё не видна в сети' };
  if (!tx.meta) return { ok: false, pending: true, error: 'Транзакция ещё не подтверждена' };
  if (tx.meta.err) return { ok: false, pending: false, error: 'Транзакция завершилась ошибкой в Solana' };

  const keys = accountKeysOf(tx);
  if (!keys.includes(order.reference)) {
    return { ok: false, pending: false, error: 'В транзакции нет номера этого заказа' };
  }

  if (tx.blockTime) {
    const blockMs = tx.blockTime * 1000;
    if (blockMs < order.createdAt - 120000) {
      return { ok: false, pending: false, error: 'Транзакция старше заказа' };
    }
    if (blockMs > order.createdAt + ORDER_ACCEPT_MS) {
      return { ok: false, pending: false, error: 'Заказ слишком старый' };
    }
  }

  const deltas = tokenDeltas(tx);
  const received = deltas.get(SHOP_WALLET) || 0n;
  const expected = BigInt(order.priceRaw);
  if (received < expected) {
    return {
      ok: false,
      pending: false,
      error: 'На кошелёк магазина пришло меньше, чем цена заказа',
      receivedRaw: received.toString()
    };
  }

  let payer = '';
  let payerDelta = 0n;
  for (const [owner, delta] of deltas.entries()) {
    if (delta < payerDelta) {
      payerDelta = delta;
      payer = owner;
    }
  }

  return { ok: true, pending: false, receivedRaw: received.toString(), payer };
}

function creditProduct(active, product, orderId, order) {
  if (!Array.isArray(active.shopPaidOrders)) active.shopPaidOrders = [];
  if (active.shopPaidOrders.includes(orderId)) return false;

  if (product.passTier) {
    const seasonNum = (order && order.passSeason) || getCurrentSeasonNum();
    if (!active.passTierBySeason || typeof active.passTierBySeason !== 'object') active.passTierBySeason = {};
    const currentTier = getPassTier(active, seasonNum);
    if (passTierRank(product.passTier) > passTierRank(currentTier)) {
      active.passTierBySeason[String(seasonNum)] = product.passTier;
    }
  }
  active.gold = (parseInt(active.gold || 0, 10) || 0) + (product.gold || 0);
  if (!active.resources || typeof active.resources !== 'object') active.resources = {};
  for (const [resourceId, amount] of Object.entries(product.resources || {})) {
    active.resources[resourceId] = (parseInt(active.resources[resourceId] || 0, 10) || 0) + amount;
  }
  active.shopPaidOrders.push(orderId);
  if (active.shopPaidOrders.length > 200) {
    active.shopPaidOrders = active.shopPaidOrders.slice(-200);
  }
  return true;
}

// Один замок на заказы: две одновременные проверки одной оплаты не начислят золото дважды.
let orderQueue = Promise.resolve();
function withOrderLock(fn) {
  const run = orderQueue.then(fn, fn);
  orderQueue = run.then(() => undefined, () => undefined);
  return run;
}

function registerPage20(app, helpers) {
  app.post('/api/page20/state', (req, res) => {
    try {
      const body = req.body || {};
      const requestedUsername = body.username || body.user || '';
      if (!requestedUsername) return res.json({ ok: false, error: 'Нет имени игрока' });
      const username = resolveShopUser(requestedUsername, body.token, helpers);
      if (!username) {
        return res.json({ ok: false, error: 'Нет доступа. Зайди в игру заново', authError: true });
      }
      const ctx = getActiveContext(username, helpers);
      if (!ctx) return res.json({ ok: false, error: 'Нет активного сейва' });

      const now = Date.now();
      const orders = loadOrders().orders
        .filter((order) => order.username === username)
        .slice(-10)
        .reverse()
        .map((order) => {
          const view = publicOrder(order);
          if (view.status === 'pending' && now > view.expiresAt) view.status = 'expired';
          return view;
        });

      return res.json({
        ok: true,
        username,
        heroName: ctx.active.name || username,
        gold: parseInt(ctx.active.gold || 0, 10) || 0,
        resources: ctx.active.resources || {},
        passTier: getPassTier(ctx.active, getCurrentSeasonNum()),
        passSeason: getCurrentSeasonNum(),
        configured: shopConfigured(),
        cluster: CLUSTER,
        rpcUrl: RPC_URL,
        usdcMint: USDC_MINT,
        usdcDecimals: USDC_DECIMALS,
        shopWallet: shopConfigured() ? SHOP_WALLET : '',
        products: productsForUser(ctx.active).map(publicProduct),
        orders
      });
    } catch (e) {
      return res.json({ ok: false, error: 'Ошибка сервера: ' + e.message });
    }
  });

  app.post('/api/page20/order', (req, res) => {
    return withOrderLock(async () => {
      try {
        const body = req.body || {};
        const requestedUsername = body.username || body.user || '';
        if (!requestedUsername) return res.json({ ok: false, error: 'Нет имени игрока' });
        const username = resolveShopUser(requestedUsername, body.token, helpers);
        if (!username) {
          return res.json({ ok: false, error: 'Нет доступа. Зайди в игру заново', authError: true });
        }
        if (!shopConfigured()) {
          return res.json({ ok: false, error: 'Кошелёк магазина ещё не вписан в server/page20.js' });
        }
        const baseProduct = PRODUCTS.find((item) => item.id === body.productId);
        if (!baseProduct) return res.json({ ok: false, error: 'Нет такого товара' });
        const ctx = getActiveContext(username, helpers);
        if (!ctx) return res.json({ ok: false, error: 'Нет активного сейва' });
        const product = productForUser(baseProduct, ctx.active);
        if (product.disabled) return res.json({ ok: false, error: 'Этот пасс уже куплен на текущий сезон' });

        const now = Date.now();
        const data = loadOrders();
        // Старые неоплаченные заказы этого игрока на тот же товар закрываем,
        // чтобы не плодить живые reference без нужды.
        for (const old of data.orders) {
          const sameProduct = old.productId === product.id;
          const otherPass = product.passTier && (old.productId === 'pass_premium' || old.productId === 'pass_elite');
          if (old.username === username && (sameProduct || otherPass) && old.status === 'pending') {
            old.status = 'expired';
          }
        }

        const order = {
          id: 'ord_' + now.toString(36) + '_' + crypto.randomBytes(6).toString('hex'),
          username,
          heroName: ctx.active.name || username,
          productId: product.id,
          priceRaw: product.priceRaw,
          gold: product.gold,
          resources: product.resources,
          passTier: product.passTier || '',
          passSeason: product.passTier ? getCurrentSeasonNum() : null,
          reference: base58Encode(crypto.randomBytes(32)),
          status: 'pending',
          createdAt: now,
          expiresAt: now + ORDER_TTL_MS,
          signature: '',
          payer: '',
          paidAt: null
        };
        data.orders.push(order);
        saveOrders(data);

        return res.json({
          ok: true,
          order: publicOrder(order),
          product: publicProduct(product),
          cluster: CLUSTER,
          rpcUrl: RPC_URL,
          usdcMint: USDC_MINT,
          usdcDecimals: USDC_DECIMALS,
          shopWallet: SHOP_WALLET
        });
      } catch (e) {
        return res.json({ ok: false, error: 'Ошибка сервера: ' + e.message });
      }
    });
  });

  app.post('/api/page20/verify', (req, res) => {
    return withOrderLock(async () => {
      try {
        const body = req.body || {};
        const requestedUsername = body.username || body.user || '';
        const orderId = String(body.orderId || '');
        const signature = String(body.signature || '');
        if (!requestedUsername) return res.json({ ok: false, error: 'Нет имени игрока' });
        const username = resolveShopUser(requestedUsername, body.token, helpers);
        if (!username) {
          return res.json({ ok: false, error: 'Нет доступа. Зайди в игру заново', authError: true });
        }
        if (!isValidSignature(signature)) return res.json({ ok: false, error: 'Неверная подпись транзакции' });

        const data = loadOrders();
        const order = data.orders.find((item) => item.id === orderId);
        if (!order) return res.json({ ok: false, error: 'Нет такого заказа' });
        if (order.username !== username) return res.json({ ok: false, error: 'Заказ другого игрока' });

        if (order.status === 'paid') {
          if (order.signature === signature) {
            const ctx = getActiveContext(username, helpers);
            return res.json({
              ok: true,
              alreadyPaid: true,
              order: publicOrder(order),
              gold: ctx ? (parseInt(ctx.active.gold || 0, 10) || 0) : 0,
              passTier: ctx ? getPassTier(ctx.active, getCurrentSeasonNum()) : 'free',
              passSeason: getCurrentSeasonNum()
            });
          }
          return res.json({ ok: false, error: 'Заказ уже оплачен другой транзакцией' });
        }

        const usedElsewhere = data.orders.some((item) => item.id !== order.id && item.signature === signature && item.status === 'paid');
        if (usedElsewhere) return res.json({ ok: false, error: 'Эта транзакция уже использована для другого заказа' });

        const tx = await rpcCall('getTransaction', [
          signature,
          { encoding: 'jsonParsed', commitment: 'confirmed', maxSupportedTransactionVersion: 0 }
        ]);

        const checked = verifyTxAgainstOrder(tx, order);
        if (!checked.ok) {
          return res.json({ ok: false, pending: !!checked.pending, error: checked.error, order: publicOrder(order) });
        }

        const product = PRODUCTS.find((item) => item.id === order.productId);
        if (!product) return res.json({ ok: false, error: 'Товар заказа больше не существует' });
        const ctx = getActiveContext(username, helpers);
        if (!ctx) return res.json({ ok: false, error: 'Нет активного сейва' });

        // Сначала начисляем и сохраняем сейв вместе с номером заказа внутри сейва.
        // Если сервер упадёт до записи заказа, повторная проверка увидит номер
        // в сейве и не начислит второй раз.
        const creditedNow = creditProduct(ctx.active, product, order.id, order);
        helpers.battleSaveUserData(username, ctx.userData);

        order.status = 'paid';
        order.signature = signature;
        order.payer = checked.payer || '';
        order.receivedRaw = checked.receivedRaw;
        order.paidAt = Date.now();
        saveOrders(data);

        return res.json({
          ok: true,
          alreadyPaid: !creditedNow,
          order: publicOrder(order),
          product: publicProduct(productForUser(product, ctx.active)),
          gold: parseInt(ctx.active.gold || 0, 10) || 0,
          resources: ctx.active.resources || {},
          passTier: getPassTier(ctx.active, getCurrentSeasonNum()),
          passSeason: getCurrentSeasonNum()
        });
      } catch (e) {
        return res.json({ ok: false, pending: true, error: 'Не удалось проверить оплату: ' + e.message });
      }
    });
  });
}

module.exports = registerPage20;
module.exports._test = {
  PRODUCTS,
  base58Encode,
  base58Decode,
  isValidPublicKey,
  isValidSignature,
  formatUsdc,
  verifyTxAgainstOrder,
  creditProduct,
  getCurrentSeasonNum,
  getPassTier,
  productForUser,
  SHOP_WALLET
};
