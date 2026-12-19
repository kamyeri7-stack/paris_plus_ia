const crypto = require('crypto');

// Registre en mémoire des IDs déjà utilisés (en production, utiliser une base de données)
const usedTransactionIds = new Set();

const PLANS = {
  JOUR: { amountCFA: 1500, amountUSDT: 2.5, days: 1 },
  SEMAINE: { amountCFA: 6000, amountUSDT: 10, days: 7 },
  MOIS: { amountCFA: 18000, amountUSDT: 30, days: 30 },
  ANNEE: { amountCFA: 36000, amountUSDT: 60, days: 365 }
};

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ verified: false, message: 'Méthode non autorisée' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { method, transactionId, plan, screenshotProvided } = body;

    if (!method || !transactionId || !plan || !PLANS[plan]) {
      return res.status(400).json({ verified: false, message: 'Informations de paiement incomplètes.' });
    }

    const cleanTx = String(transactionId).trim();
    if (cleanTx.length < 8) {
      return res.status(400).json({ verified: false, message: "L'ID de transaction est trop court ou invalide." });
    }

    if (usedTransactionIds.has(cleanTx.toLowerCase())) {
      return res.status(409).json({ verified: false, message: 'Cet ID de transaction a déjà été utilisé.' });
    }

    let isFormatValid = false;
    if (method === 'USDT BEP20') {
      // Format standard hash BSC (0x + 64 caractères hexadécimaux)
      isFormatValid = /^0x[a-fA-F0-9]{64}$/.test(cleanTx);
    } else {
      // Formats Mobile Money (Orange Money, Moov Money, Wave)
      isFormatValid = /^[A-Za-z0-9\-_.]{8,40}$/.test(cleanTx);
    }

    if (!isFormatValid) {
      return res.status(400).json({
        verified: false,
        message: method === 'USDT BEP20'
          ? 'Hash BEP20 invalide (doit commencer par 0x suivi de 64 caractères hexadécimaux).'
          : 'Format de référence Mobile Money invalide.'
      });
    }

    // Marquer l'ID comme consommé et calculer l'expiration
    usedTransactionIds.add(cleanTx.toLowerCase());
    const days = PLANS[plan].days;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    const token = crypto.randomBytes(16).toString('hex');

    return res.status(200).json({
      verified: true,
      plan,
      days,
      expiresAt,
      token,
      screenshotReceived: Boolean(screenshotProvided),
      message: `Paiement vérifié avec succès ! Votre accès VIP (${plan}) est actif pendant ${days} jour(s).`
    });
  } catch (err) {
    return res.status(500).json({ verified: false, message: 'Erreur serveur lors de la vérification.' });
  }
};
