# Portfolio — structure & durcissement

Site **100 % statique** : aucun serveur applicatif, aucune base de données, aucun formulaire,
aucun script tiers. C'est volontaire — moins de code exécuté côté serveur, moins de surface d'attaque.

## Arborescence

```
portfolio-michael-labarre/
├── index.html              Page unique (contenu seulement)
├── 404.html                Page d'erreur autonome (aucune dépendance)
├── robots.txt
├── .htaccess               En-têtes de sécurité, HTTPS, cache, blocages
├── og-image.jpg            Image de partage (1200×630)
└── assets/
    ├── css/styles.css      Feuille de style unique
    ├── js/main.js          Menu mobile + année du pied de page
    ├── fonts/              Inter auto-hébergée (+ licence)
    └── projects/           7 visuels illustratifs
```

Le HTML ne contient **ni `<style>` ni `<script>` inline ni attribut `style`** : c'est ce qui permet
une Content-Security-Policy stricte sans `unsafe-inline`.

## Ce que fait `.htaccess`

| Protection | Effet |
|---|---|
| Redirection 301 vers HTTPS | Toute requête http → https (hors `localhost`/`127.0.0.1`) |
| `Strict-Transport-Security` | HSTS 1 an, uniquement envoyé en HTTPS |
| `Content-Security-Policy` | Seules les ressources du site peuvent charger ; aucun script inline |
| `X-Content-Type-Options: nosniff` | Empêche l'interprétation d'un fichier comme un autre type |
| `X-Frame-Options: DENY` + `frame-ancestors 'none'` | Interdit l'intégration du site dans une iframe (clickjacking) |
| `Referrer-Policy` | Ne transmet que l'origine aux sites externes |
| `Permissions-Policy` | Désactive géolocalisation, micro, caméra, paiement, USB |
| `Cross-Origin-Opener-Policy` / `-Resource-Policy` | Isole le document des fenêtres tierces |
| Blocage `.git`, `.env`, `.vscode`, `*.md`, `*.sql`, `*.log`, `*.bak`… | 403 sur tout fichier technique |
| `Options -Indexes` | Pas de listing de dossier |
| `ErrorDocument 404` | Page d'erreur maison |

## À faire au moment de la mise en ligne

1. **HTTPS obligatoire** — certificat Let's Encrypt activé chez l'hébergeur (gratuit).
2. **`ErrorDocument 404 /404.html`** — si le site n'est pas à la racine du domaine mais dans un
   sous-dossier, remplacer par `/nom-du-dossier/404.html`. En local sur WAMP
   (`localhost/portfolio-michael-labarre/`), Apache affiche sa page par défaut car `/404.html`
   pointe vers la racine de `www` : c'est normal, la page `404.html` du projet reste accessible
   directement.
3. **`og:image`** — remplacer `og-image.jpg` par une URL absolue
   (`https://votre-domaine/og-image.jpg`) dans `index.html`, sinon LinkedIn/Facebook n'afficheront
   pas l'aperçu. Ajouter aussi `<meta property="og:url" content="https://votre-domaine/">`.
4. **Compression / cache** — `mod_expires` et `mod_deflate` sont souvent actifs en mutualisé. Sous
   WAMP ils sont désactivés par défaut : décommenter `LoadModule expires_module` et
   `LoadModule deflate_module` dans `httpd.conf`, puis redémarrer Apache, pour activer les règles
   déjà présentes dans `.htaccess`.
5. **Sauvegardes** — conserver une copie du site (Git + archive) hors du serveur.
6. **Comptes** — 2FA sur l'hébergeur, le registrar du domaine et le compte Git ; mots de passe
   uniques.
7. **Adresse e-mail** — l'adresse `mailto:` reste publique et peut être récoltée par des robots.
   Si le spam devient gênant : adresse dédiée (alias), filtre anti-spam côté boîte, ou formulaire
   de contact (qui suppose alors un backend, voir la section suivante).

## Si un jour le site devient dynamique

Une vraie architecture MVC (Model / View / Controller) ne se justifie qu'à partir du moment où il y
a du code serveur à organiser : formulaire de contact, back-office, base de données. Dans ce cas :

```
public/index.php          point d'entrée unique (front controller)
app/Core/                 routeur, requête, réponse, vues
app/Controllers/          logique des pages
app/Models/               accès aux données (PDO, requêtes préparées)
app/Views/                gabarits HTML
config/                   configuration hors racine web
var/logs/                 journaux
```

Points de sécurité indispensables à ce moment-là : requêtes préparées PDO, jetons CSRF,
validation et échappement systématiques, sessions `HttpOnly` + `Secure` + `SameSite`,
`password_hash()`/`password_verify()`, limitation du débit sur le formulaire, envoi d'e-mail via SMTP
avec SPF/DKIM, journaux hors webroot, dépendances à jour (`composer audit`).

## Vérifications effectuées

- Lighthouse : **100 / 100 / 100** (accessibilité, bonnes pratiques, SEO)
- 0 erreur console, 0 violation CSP
- En-têtes présents sur `index.html` (contrôle `curl -I`)
- Fichiers sensibles : 403 (`.git`, `.env`, `.htaccess`, `*.md`, listing de dossier)
- Menu mobile : ouverture, fermeture au clic sur un lien, à l'extérieur et via Échap
- Mobile 375 px : aucun débordement horizontal
