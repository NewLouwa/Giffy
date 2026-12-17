# Giffy pour Stash

[English](../README.md) · Français

Galerie de GIF et de WebM sans piste audio pour Stash 0.32.1.

[Historique](CHANGELOG.md) · [Sécurité](SECURITY.md) · [Contribuer](CONTRIBUTING.md) · [Licence MIT](../LICENSE)

![Galerie Giffy sur une bibliothèque synthétique](../assets/gallery.png)

## Installation par catalogue

Cette préversion est privée. Suivre le [guide du catalogue Stash-Plugins](https://github.com/NewLouwa/Stash-Plugins/blob/main/fr/README.md) pour servir l’index sur un réseau de confiance. Dans **Paramètres → Plugins → Plugins disponibles**, ajouter la source, installer **Giffy** et actualiser la page. Le plugin fonctionne sans installation supplémentaire.

## Installation manuelle

1. Copier giffy.yml, split.js et split.css dans un sous-dossier giffy du dossier plugins de Stash.
2. Recharger les plugins depuis les paramètres, puis actualiser le navigateur.
3. Dans le menu des catégories, ouvrir GIFs (icône GIF encadrée) ou accéder à /plugins/giffy. Le plugin Giffy intègre son icône SVG aux couleurs du thème Stash.

## Langue

L’interface est en anglais par défaut. Dans la catégorie **GIFs**, ouvre **Language** et choisis **Français**. La langue change immédiatement et reste enregistrée dans ce navigateur si le stockage local est disponible. Les autres plugins et la langue de Stash restent inchangés.

## Galerie

La galerie affiche uniquement les fiches à fichier unique identifiées par le codec GIF et les WebM sans audio. Les noms de fichiers renommés en JPG restent pris en compte si le codec est GIF. Aucun PNG ou WebP à examiner. La grille affiche 48 cartes par page, WebM en premier. La miniature est remplacée au survol ou au focus clavier après 120 ms.

Stash filtre et pagine côté serveur. Les identifiants et compteurs des pages visitées sont conservés dans le stockage local du navigateur et réutilisés pendant 24 h. Les originaux ne sont pas enregistrés par le plugin. La page visible est actualisée à l’ouverture, au retour dans l’onglet et toutes les 90 secondes. Le bouton Actualiser permet de forcer la mise à jour.

## Diaporama

Le bouton Diaporama ouvre le premier média de la page actuelle et enchaîne les GIF et WebM muets, y compris au-delà de cette page. Après le dernier, la lecture revient au premier. Le délai par média est de 5 secondes par défaut, réglable de 3 à 30 secondes et enregistré dans le navigateur.

Les flèches permettent de naviguer. Espace suspend ou reprend le défilement, sans figer l’animation. Échap ferme le diaporama. Les médias indisponibles sont sautés en lecture automatique.

Dans Réglages du diaporama, choisir une durée fixe ou un nombre de lectures par média, la vitesse, l’ordre normal, inversé ou aléatoire et le cadrage. Les réglages sont conservés dans le navigateur. F active le plein écran. Adapter à l’écran conserve les proportions, Taille d’origine évite aussi tout agrandissement.

Sélectionner permet de cocher des cartes sur plusieurs pages ou d’ajouter une page entière. Le bouton Sélection lance ce sous-ensemble dans l’ordre de sélection, inversé ou mélangé. La sélection est temporaire. Le mode inversé commence au dernier média, le mode aléatoire mélange toute la liste.

Les GIF à vitesse modifiée ou en mode répétition nécessitent ImageDecoder. Si le navigateur ne peut pas décoder les images ou si le GIF est fixe, la lecture revient à la vitesse native pendant la durée configurée.

## Dossier des GIF

Le réglage est facultatif et propre au navigateur. Utiliser un chemin absolu de dossier existant et indexé dans Stash. Enregistrer ne lance aucune opération. Prévisualiser liste les GIF de toutes les pages avant validation. Les WebM, archives, collisions de noms connues et fichiers déjà rangés sont exclus. Le contrôle utilise les données indexées, il ne détecte pas les fichiers absents de la base. Choisir un dossier dédié et vérifier son contenu avant confirmation.

Après confirmation explicite, le plugin recalcule la liste puis demande le déplacement à Stash par moveFiles. En cas d’erreur, vérifier le dossier avant de recommencer. Un déplacement peut modifier les chemins utilisés par d’autres applications. Aucun scan automatique.

## WebM

Avec le plugin actif, le navigateur ajoute une exclusion aux requêtes JSON FindScenes de Stash sur /graphql avant la pagination. Elle vise les scènes à fichier unique dont le chemin finit par .webm, avec codec vidéo renseigné et codec audio vide. Une piste audio silencieuse reste une piste audio. Les scènes multifichiers restent dans Vidéos pour éviter de masquer une autre version.

Un clic sur un WebM dans GIF ouvre le lecteur de scène. La fiche reste dans la base. Les accès directs par identifiant, les autres opérations GraphQL, les clients externes et les listes déjà en cache ne sont pas filtrés. Recharger la page après installation ou désactivation. L’interception de fetch dépend de la requête native de Stash 0.32.1.

![Diaporama de démonstration](../assets/slideshow.png)

## Mise à jour et désinstallation

Utiliser **Paramètres → Plugins → Plugins installés** pour mettre à jour ou supprimer une installation par catalogue. Pour une installation manuelle, remplacer ou retirer uniquement le dossier du plugin Giffy puis recharger les plugins. Éviter les installations en double. Actualiser la page pour retirer le filtre vidéo. Les déplacements effectués ne sont pas annulés et les préférences du navigateur restent sous les clés commençant par `giffy.v3.`.

Si l’icône manque, vérifier que Giffy est activé et recharger la page. En cas d’index obsolète, vérifier le cache du serveur. Les installations en sous-chemin nécessitent une URL de base de même origine et un routage Stash compatible. Les autres plugins modifiant fetch ou FindScenes peuvent affecter le filtre vidéo.

## Tests

Avec Node.js 22 ou supérieur, lancer `node --test test.cjs`. Les fichiers et réponses réseau sont synthétiques. Le test ne contacte aucun serveur.
