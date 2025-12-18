# GoldGame 🎮

**GoldGame** est un jeu de stratégie multijoueur en temps réel où les joueurs incarnent des mineurs cherchant de l'or sur un plateau de 64 cartes.

## 📋 Description du jeu

GoldGame est un jeu de mémoire et de stratégie où 2 à 5 joueurs s'affrontent pour collecter le maximum de pépites d'or. Le jeu se déroule sur un plateau de 8x8 cartes face cachée. Chaque joueur doit choisir stratégiquement deux cartes par tour pour tenter de récupérer des pépites d'or.

### 🎯 Objectif

Collecter le maximum de points en révélant des combinaisons de cartes gagnantes. Le joueur avec le score le plus élevé à la fin de la partie remporte la victoire.

### 🃏 Types de cartes

Le jeu contient trois types de cartes :

1. **Pépites d'or** (valeur 1, 2, 3 ou 4 points)
   - Plus la valeur est élevée, plus elle rapporte de points

2. **Mineurs** (valeurs 2, 3, 4 ou 5)
   - Chaque mineur a une couleur associée (bleu, rouge, vert, orange, violet)
   - Les mineurs peuvent extraire des pépites s'ils ont une valeur supérieure ou égale à la pépite

3. **Dynamite** ⚠️
   - Détruit les deux cartes choisies sans rapporter de points

### 🎲 Règles du jeu

1. **Déroulement d'un tour** :
   - Le joueur dont c'est le tour choisit une première carte
   - Il choisit ensuite une seconde carte
   - Les deux cartes sont comparées selon les règles ci-dessous
   - Après avoir vu le résultat, le joueur appuie sur "Passer au tour suivant"
   - Le tour passe au joueur suivant

2. **Règles de comparaison** :
   - **Mineur + Pépite** : Si la valeur du mineur ≥ valeur de la pépite → Le joueur de la couleur du mineur gagne les points de la pépite. Sinon, aucune carte n'est retirée.
   - **Mineur + Mineur** : Le mineur avec la valeur la plus élevée gagne, l'autre carte est retirée. Si égalité, les deux cartes sont retournées.
   - **Pépite + Pépite** : Les deux cartes sont retournées, aucun point n'est gagné.
   - **Dynamite** : Si une des deux cartes est une dynamite, les deux cartes sont retirées sans rapporter de points.

3. **Fin de partie** :
   - La partie se termine lorsque toutes les cartes ont été jouées ou retirées
   - Le joueur avec le score le plus élevé gagne

### 👥 Nombre de joueurs

- **2 joueurs** : Chaque joueur contrôle 2 équipes de couleurs différentes
- **3 joueurs** : Chaque joueur contrôle 1 équipe, 2 équipes neutres
- **4 joueurs** : Chaque joueur contrôle 1 équipe, 1 équipe neutre
- **5 joueurs** : Chaque joueur contrôle 1 équipe

## 💬 Système de chat par Socket.IO

GoldGame intègre un système de chat en temps réel utilisant **Socket.IO** pour permettre la communication entre les joueurs.

### Fonctionnalités du chat

- **Chat global** : Communication publique avec tous les joueurs connectés
- **Messages privés** : Envoyez un message privé à un joueur spécifique en utilisant `@pseudo votre message`
- **Messages système** : Informations automatiques sur les événements du jeu (début de partie, tours, etc.)
- **Liste des joueurs** : Affichage en temps réel de tous les joueurs connectés avec leurs scores
- **Emojis** : Support d'emojis et de caractères spéciaux (tapez `:` suivi de Tab pour l'autocomplétion)
  - `:smile:`, `:laugh:`, `:wink:`, `:coeur:`, etc.

### Architecture Socket.IO

Le système utilise WebSockets pour une communication bidirectionnelle en temps réel :

- **Événements serveur → client** :
  - `bienvenue` : Connexion réussie avec liste des scores
  - `message` : Nouveau message (public ou privé)
  - `liste` : Mise à jour de la liste des joueurs et scores
  - `goldgame` : Début d'une partie avec les équipes
  - `showCard` : Affichage d'une carte révélée
  - `nextTurn` : Passage au tour suivant

- **Événements client → serveur** :
  - `login` : Connexion d'un nouveau joueur
  - `message` : Envoi d'un message (public ou privé)
  - `goldgame` : Demande de démarrage d'une partie
  - `choice` : Choix d'une carte par un joueur
  - `nextTurn` : Confirmation de fin de tour
  - `logout` : Déconnexion volontaire
  - `leavegame` : Quitter une partie en cours

## 🚀 Installation et démarrage

### Prérequis

- Node.js (version 12 ou supérieure)
- npm (Node Package Manager)

### Installation

1. Clonez le dépôt :
```bash
git clone <url-du-depot>
cd gold_gauthier_omari_2a
```

2. Installez les dépendances :
```bash
npm install
```

### Démarrage du serveur

```bash
node index.js
```

Le serveur démarre sur le port **8080**. Ouvrez votre navigateur et accédez à :

```
http://localhost:8080
```

## 📦 Structure du projet

```
gold_gauthier_omari_2a/
├── index.js              # Serveur Express et gestion Socket.IO
├── goldGame.js           # Logique métier du jeu (classes Card, Board, Game, etc.)
├── package.json          # Configuration npm et dépendances
├── .gitignore           # Fichiers ignorés par Git
├── README.md            # Ce fichier
└── public/
    ├── lobby.html       # Interface du lobby et du jeu
    ├── lobby.js         # Code client (gestion du chat et du jeu)
    ├── lobby.css        # Styles CSS
    └── img/             # Images des cartes (pépites, mineurs, dynamite)
```

## 🛠️ Technologies utilisées

- **Node.js** : Environnement d'exécution JavaScript
- **Express** : Framework web pour le serveur
- **Socket.IO** : Bibliothèque pour la communication temps réel via WebSockets
- **HTML/CSS/JavaScript** : Technologies frontend

## 📝 Notes importantes

- Quand le choix des deux cartes a été réalisé, **appuyer sur le bouton "Passer au tour suivant"** situé en dessous du chat pour valider votre tour
- Le chat fonctionne à la fois dans le lobby et pendant la partie
- Les scores sont mis à jour en temps réel pour tous les joueurs
- Si un joueur se déconnecte, une IA le remplace automatiquement

## 👥 Développeurs

Projet développé par Gauthier et Omari.

---

**Bon jeu et bonne chance dans votre quête de l'or ! ⛏️✨**
