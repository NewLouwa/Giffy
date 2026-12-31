# Giffy pour Stash

[English](../README.md) · Français

Retrouve tes GIF et les WebM sans piste audio dans **GIFs**. Survole une carte pour la lire ou coche plusieurs animations pour les regarder en boucle. Aucun déplacement de fichier n’est nécessaire.

[Installation](#installation-et-mise-à-jour) · [Essai guidé](#trois-gif-en-boucle) · [Réglages](#réglages) · [Dépannage](#dépannage)

![Trois cartes cochées dans la grille et bouton Sélection (3) actif](../assets/gallery-fr.png)

*Dans cette bibliothèque fictive, trois GIF sont cochés parmi douze GIF et un WebM. Le floutage est réservé aux captures.*

## Installation et mise à jour

1. Dans **Paramètres → Plugins → Plugins disponibles**, ajoute une seule fois la source **NewLouwa** avec le chemin local `newlouwa`. Si elle existe déjà, passe directement à l’étape 2.

   ```text
   https://newlouwa.github.io/Stash-Plugins/index.yml
   ```

2. Sélectionne **Giffy**, clique sur **Installer**, puis actualise le navigateur et ouvre **GIFs**.
3. Dans **Plugins installés**, clique sur **Rechercher les mises à jour**, coche **Giffy**, clique sur **Mettre à jour** et actualise la page.

Giffy fonctionne sans dépendance supplémentaire. L’interface démarre en anglais. Dans **GIFs**, choisis **Language → Français**. Ton navigateur mémorise ce choix.

<details>
<summary>Installation manuelle de secours</summary>

Télécharge le [ZIP de Giffy 1.0.0-rc.3](https://github.com/NewLouwa/Giffy/releases/download/v1.0.0-rc.3/giffy-1.0.0-rc.3.zip) et extrais-le dans le sous-dossier `giffy` du répertoire des plugins de Stash. Recharge les plugins puis actualise la page. Pour passer au catalogue, sauvegarde et retire d’abord la copie manuelle afin d’éviter deux installations.

</details>

## Trois GIF en boucle

1. Ouvre **GIFs → Sélectionner** et coche trois cartes. Tu peux changer de page sans perdre la sélection.
2. Clique sur **Sélection (3)**. **Tout lire** inclurait aussi les autres cartes.
3. Dans **Réglages**, choisis **Lectures → 2 fois**. Appuie sur **F** pour passer en plein écran.

![Deuxième GIF sur trois, défilement suspendu et réglage Lectures sur 2 fois](../assets/slideshow-fr.png)

*Le compteur indique la place du GIF dans la sélection. « Reprendre » relance le défilement.*

## Réglages

| Pour… | Choisis… |
| --- | --- |
| Laisser le même temps à chaque carte | **Lectures → Durée fixe**, de 3 à 30 s, 5 s par défaut |
| Ralentir ou accélérer l’animation | **Vitesse**, de 0,25× à 3× |
| Changer la séquence | **Ordre → Normal**, **Inversé** ou **Aléatoire** |
| Éviter d’agrandir les petits GIF | **Affichage → Taille d’origine** |

**← / →** change de carte. **Espace** suspend le défilement et laisse l’animation jouer. **Échap** quitte le plein écran ou ferme le diaporama. Les réglages restent dans ce navigateur. La sélection est temporaire.

## Ce qui apparaît dans GIFs

Stash identifie les GIF par codec, même avec une extension JPG. La galerie retient les fiches à fichier unique. Un WebM doit contenir une piste vidéo et aucune piste audio. Une piste audio silencieuse suffit à le laisser dans **Scènes**.

Giffy filtre les listes natives `FindScenes` du navigateur. Les fiches WebM restent accessibles par leur lien direct. Les autres clients, les listes déjà en cache et les requêtes par identifiant ne changent pas.

## Dépannage

| Symptôme | Vérification |
| --- | --- |
| Icône absente | Active Giffy dans les plugins installés et recharge la page. Vérifie qu’il existe une seule copie. |
| Dernier ajout absent | Clique sur **Actualiser**. Les pages de 48 cartes se rafraîchissent automatiquement toutes les 90 s quand l’onglet est visible. Seuls les identifiants et compteurs sont réutilisés pendant 24 h. |
| Vitesse ou répétitions ignorées | Les GIF fixes ou les navigateurs sans `ImageDecoder` utilisent la lecture native à durée fixe. |
| WebM encore visible dans les scènes | Vérifie les pistes et les autres plugins qui modifient `fetch`. Sous un sous-chemin, vérifie le routage de Stash et l’URL de base de même origine. |

## Dossier des GIF

Le réglage est facultatif et propre au navigateur. Utiliser un chemin absolu de dossier existant et indexé dans Stash. Enregistrer ne lance aucune opération. Prévisualiser liste les GIF de toutes les pages avant validation. Les WebM, archives, collisions de noms connues et fichiers déjà rangés sont exclus. Le contrôle utilise les données indexées, il ne détecte pas les fichiers absents de la base. Choisir un dossier dédié et vérifier son contenu avant confirmation.

Après confirmation explicite, le plugin recalcule la liste puis demande le déplacement à Stash par moveFiles. En cas d’erreur, vérifier le dossier avant de recommencer. Un déplacement peut modifier les chemins utilisés par d’autres applications. Aucun scan automatique.

## Désinstallation

Utiliser **Paramètres → Plugins → Plugins installés** pour mettre à jour ou supprimer une installation par catalogue. Pour une installation manuelle, remplacer ou retirer uniquement le dossier du plugin Giffy puis recharger les plugins. Éviter les installations en double. Actualiser la page pour retirer le filtre vidéo. Les déplacements effectués ne sont pas annulés et les préférences du navigateur restent sous les clés commençant par `giffy.v3.`.

## Compatibilité et vérifications

La préversion 1.0.0-rc.3 a été testée sur Stash 0.32.1 sous Windows dans Edge, avec et sans Ember 0.9.1, à 390 et 1 600 pixels de large.

Testé sur **Stash 0.32.1** dans Docker avec Chromium. L’installation de 0.4.1, la mise à jour vers 1.0.0-rc.2 et la suppression ont utilisé le gestionnaire de paquets avec une copie isolée du catalogue. Le test d’interface couvre les deux langues, la sélection et les réglages du diaporama. Les autres versions de Stash et les navigateurs mobiles natifs restent à vérifier.

Pour les tests locaux uniquement, lance `node --test test.cjs` avec Node.js 22 ou supérieur.

[Historique](CHANGELOG.md) · [Sécurité](SECURITY.md) · [Contribuer](CONTRIBUTING.md) · [Licence MIT](../LICENSE)
