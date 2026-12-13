# Verdone — site vitrine + tableau de bord

Un seul projet Next.js pour :
- **le site public** : `/`, `/collection`, `/montres/[slug]`, `/maison` (contact) ;
- **le tableau de bord** : `/admin` (vue d'ensemble, catalogue, stock, ventes, demandes, paramètres).

Stack : Next.js 16 (App Router, Server Actions), React 19, Tailwind CSS 4, Prisma 7 + PostgreSQL (Neon).

<p align="center"><img src="docs/captures/01-accueil.jpg" alt="Page d'accueil Verdone" width="720"></p>

## Aperçu

> Captures prises avec les données de démonstration (`npm run db:seed`). Les montres, marques et ventes sont fictives.

### Site vitrine

| Accueil | Collection |
|---|---|
| ![Accueil](docs/captures/01-accueil.jpg) | ![Collection avec filtres](docs/captures/02-collection.jpg) |
| **Fiche montre** | **La Maison et contact** |
| ![Fiche montre](docs/captures/03-fiche-montre.jpg) | ![La Maison et formulaire de contact](docs/captures/04-maison-contact.jpg) |

- **Accueil** : grande image, pièces mises en avant (choisies depuis le dashboard), histoire, garanties, univers Homme / Femme.
- **Collection** : filtres par genre, marque, bracelet, disponibilité, recherche et tri ; 12 montres par page.
- **Fiche montre** : galerie, prix, disponibilité en temps réel, caractéristiques, bouton « Commander » (WhatsApp ou formulaire), suggestions.
- **La Maison** : présentation et formulaire de contact. Les demandes arrivent dans le dashboard.

### Tableau de bord

**Connexion** (`/admin/login`)

![Connexion](docs/captures/05-connexion.jpg)

**Vue d'ensemble** : chiffre d'affaires et bénéfice de l'année en courbes, dernières ventes, modèles les plus rentables, TVA du mois, calculateur de prix, objectifs et alertes de stock.

![Vue d'ensemble](docs/captures/06-vue-ensemble.jpg)

**Catalogue** : liste des montres avec stock, coût de revient, prix, marge et statut sur le site ; formulaire d'ajout avec photos.

![Catalogue](docs/captures/07-catalogue.jpg)

**Fiche d'une montre** : photos (principale, suppression), chiffres clés, caractéristiques, courbe des ventes sur 12 mois, historique des entrées et des ventes, modification de la fiche.

![Fiche montre dans le dashboard](docs/captures/08-fiche-admin.jpg)

**Stock & achats** : valeur du stock, achats et droits de douane du mois, historique des arrivages ; le coût de revient se calcule pendant la saisie.

![Stock](docs/captures/09-stock.jpg)

**Ventes** : chiffres du mois, cumul jour par jour comparé à l'objectif, journal des ventes (acomptes à solder) ; la marge s'affiche pendant la saisie.

![Ventes](docs/captures/10-ventes.jpg)

**Demandes clients** : messages reçus depuis le site, lien WhatsApp direct, inscrits à la newsletter.

![Demandes clients](docs/captures/11-demandes.jpg)

**Paramètres** : TVA, objectifs, coordonnées affichées sur le site, comptes administrateur et vendeur.

![Paramètres](docs/captures/12-parametres.jpg)

## 1. Installation

Prérequis : Node.js 20.19 ou plus récent.

```bash
npm install
```

## 2. Fichier `.env`

Copiez `.env.example` en `.env`, puis remplissez :

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | URL Neon **avec** `-pooler` (utilisée par l'application) |
| `DIRECT_URL` | URL Neon **sans** `-pooler` (utilisée pour les migrations) |
| `SESSION_SECRET` | 32 caractères minimum. Générer : `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Premier compte administrateur créé par le seed |
| `BLOB_READ_WRITE_TOKEN` | Jeton Vercel Blob pour les photos. Ajouté automatiquement par Vercel quand le store est relié au projet. Vide en local |

Le fichier `.env` ne doit jamais être partagé ni envoyé sur Git.

## 3. Base de données

```bash
npx prisma migrate deploy   # crée les tables (migration "init" fournie)
npm run db:seed             # admin + paramètres + catalogue de démonstration
```

Pour ne pas créer les données de démonstration : `SEED_DEMO=false npm run db:seed`
(sous Windows PowerShell : `$env:SEED_DEMO="false"; npm run db:seed`).

Après une modification de `prisma/schema.prisma` : `npx prisma migrate dev --name description_du_changement`.

### Catalogue réel (montres Curren)

```bash
npm run db:import                    # ajoute les 26 montres Curren et leurs 72 photos
npm run db:import -- --masquer-demo  # idem, et retire du site les 9 montres de démonstration
```

Les photos (vue studio, vue inclinée, coffret) sont dans `public/images/catalogue/`. Les données sont dans `prisma/catalogue-curren.json`.
Le stock de départ est enregistré comme un arrivage du fournisseur NJ Global Trade, au prix d'achat de 4 500 FCFA par pièce (champ `purchasePrice` du JSON).
La commande peut être relancée : les fiches et les photos sont mises à jour, mais le stock n'est jamais modifié.

## 4. Lancer

```bash
npm run dev      # développement : http://localhost:3000
npm run build && npm start   # production
```

Dashboard : http://localhost:3000/admin (identifiants = `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## Règles de calcul

- **Coût de revient d'une pièce** = prix d'achat + transport (total ÷ quantité) + droits de douane (% du prix d'achat).
- **Coût moyen pondéré** : recalculé à chaque entrée de stock.
- **Vente** : HT = TTC ÷ (1 + TVA), TVA collectée = TTC − HT, bénéfice = HT − coût moyen. Le stock baisse d'une pièce.
- Montants en FCFA entiers. TVA par défaut 19,25 % (modifiable dans Paramètres).
- Numérotation automatique : entrées `E-0001`, ventes `F-0001`.

## Photos

Le stockage des photos s'adapte tout seul :

- **Sur Vercel** (`BLOB_READ_WRITE_TOKEN` présent) : les photos sont stockées sur **Vercel Blob**.
  Elles partent directement du navigateur vers Blob (route `/api/upload`, réservée aux utilisateurs connectés),
  ce qui contourne la limite de 4,5 Mo par requête de Vercel. 5 Mo maximum par photo, 8 photos par envoi.
- **En local** (pas de jeton) : les photos vont dans `storage/uploads/` et sont servies par `/uploads/...`.

Le store Blob doit être en accès **public** (les photos sont affichées sur le site).
Pour tester Blob depuis votre PC : `npx vercel env pull .env.local` récupère le jeton.

Les photos de démonstration (`public/images`) viennent de Pexels (voir `public/images/credits.json`).
Certaines montrent le logo d'une autre marque sur le cadran : à remplacer par vos propres photos.

## Mise en ligne sur Vercel

1. Importer le dépôt dans Vercel.
2. Dans *Settings → Environment Variables* : `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`
   (`BLOB_READ_WRITE_TOKEN` est déjà ajouté par le store Blob relié au projet).
3. Créer les tables une fois depuis votre PC, avec les URL Neon dans `.env` : `npx prisma migrate deploy`, puis `npm run db:seed`.
4. Déployer. La commande `build` génère le client Prisma automatiquement.

## Structure

```
prisma/            schéma, migrations, seed
src/app/(site)/    pages publiques
src/app/admin/     dashboard (login + (panel)/...) et actions serveur
src/components/    composants site, admin, graphiques
src/lib/           calculs, formatage, session, accès base
src/proxy.ts       protection des routes /admin
src/app/api/upload jeton d'envoi Vercel Blob
docs/captures/     captures d'écran de ce README
```
