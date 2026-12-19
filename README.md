# Paris+IA — PWA (prête pour PWABuilder APK)

Application web progressive (PWA) de pronostics sportifs en temps réel (couleurs bleu, blanc et orange).

## Contenu du projet
- `index.html` : Interface complète Paris+IA (Pronostic gratuit, 3 Combinés VIP, Pronostics VIP, Paiements Mobile Money & USDT BEP20, Connexion/Inscription/Admin).
- `manifest.json` & `sw.js` & `icons/` : Configuration PWA prête pour **PWABuilder** (génération APK Android).
- `api/matches.js` : Synchronisation temps réel via `API_SPORTS_KEY` (Football D1/D2 Europe + compétitions internationales, Basketball, Hockey).
- `api/verify-payment.js` : Vérification côté serveur des IDs de transaction Mobile Money et USDT BEP20 avant déblocage VIP.
- `server.js` & `package.json` & `vercel.json` : Prêt pour déploiement local Node.js ou sur Vercel.

## Déploiement rapide sur Vercel
1. Importez ce dossier sur un dépôt GitHub.
2. Connectez le dépôt sur Vercel.
3. Ajoutez la variable d'environnement `API_SPORTS_KEY` avec votre clé API.
4. Déployez puis utilisez l'URL HTTPS générée dans **PWABuilder** pour exporter l'APK Android.
