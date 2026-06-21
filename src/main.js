import './style.css'

// Dimensions du plateau : 6 lignes, 7 colonnes
const rows = 6;
const cols = 7;

// État de la partie : quel joueur doit jouer (1 ou 2), et si la partie est terminée
let currentPlayer = 1;
let gameOver = false;

// Le plateau de jeu : un tableau 2D où 0 = vide, 1 = joueur 1, 2 = joueur 2
let board = createBoard();

// Références aux éléments du DOM qu'on va manipuler
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');

// Affiche le plateau à l'écran en se basant sur les données de `board`.
// Régénère entièrement le HTML à chaque appel (le DOM "suit" les données,
// jamais l'inverse).
function render() {
  boardEl.innerHTML = ''; // on vide l'affichage précédent

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');

      // Colore la case selon le joueur qui l'occupe
      if (board[row][col] === 1) {
        cell.classList.add('player1');
      }

      if (board[row][col] === 2) {
        cell.classList.add('player2');
      }

      // Au clic sur une case, on joue dans sa colonne
      cell.addEventListener('click', () => {
        handleClick(col);
      })

      boardEl.appendChild(cell);
    }
  }
}

// Crée un plateau vide : un tableau de `rows` lignes,
// chaque ligne étant un tableau de `cols` zéros.
function createBoard() {
  const board = [];
  for (let row = 0; row < rows; row++) {
    const newRow = [];
    for (let col = 0; col < cols; col++) {
      newRow.push(0);
    }
    board.push(newRow);
  }
  return board;
}

// Trouve la ligne où un pion doit atterrir dans une colonne donnée.
// Le pion "tombe" : on cherche la première case vide en partant du bas.
// Retourne -1 si la colonne est pleine.
function basEnHautCol(col) {
  for (let row = rows - 1; row >= 0; row--) {
    if (board[row][col] === 0) {
      return row;
    }
  }
  return -1
}

// Gère un clic sur une colonne : place le pion du joueur actuel,
// vérifie victoire/match nul, puis passe au joueur suivant.
function handleClick(col) {
  if (gameOver) return; // la partie est finie, on ignore les clics

  const row = basEnHautCol(col);
  if (row === -1) return; // colonne pleine, on ignore le clic

  board[row][col] = currentPlayer; // on place le pion
  render(); // on met à jour l'affichage

  // Victoire ?
  if (checkWin(row, col, currentPlayer) === true) {
    statusEl.textContent = `Joueur ${currentPlayer === 1 ? '🔴' : '🟡'} a gagné !`;
    gameOver = true;
    return;
  }

  // Match nul ?
  if (checkDraw() === true) {
    statusEl.textContent = 'Match nul !';
    gameOver = true;
    return;
  } else {
    // Sinon, on passe la main à l'autre joueur
    if (currentPlayer === 1) {
      currentPlayer = 2;
    } else {
      currentPlayer = 1;
    }
    statusEl.textContent = `Au tour du joueur ${currentPlayer === 1 ? '🔴' : '🟡'}`;
  }
}

// Vérifie si le plateau est entièrement rempli (aucune case à 0).
// Si c'est le cas, c'est match nul.
function checkDraw() {
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (board[row][col] === 0) {
        return false // une case vide trouvée -> pas encore plein
      }
    }
  }
  return true; // aucune case vide trouvée -> plateau plein
}

// Compte combien de pions du même joueur s'alignent dans une direction
// donnée (dr, dc), en partant de la case juste à côté de (row, col).
// S'arrête dès qu'on sort du plateau ou qu'on tombe sur un pion différent.
function countDirection(row, col, dr, dc, player) {
  let count = 0;
  let r = row + dr;
  let c = col + dc;

  while (r >= 0 && rows - 1 >= r && c >= 0 && cols - 1 >= c && board[r][c] === player) {
    count++;
    r += dr;
    c += dc;
  }
  return count;
}

// Vérifie si le pion qu'on vient de poser en (row, col) complète
// un alignement de 4 pions du même joueur, dans l'un des 4 axes possibles :
// horizontale, verticale, et les deux diagonales.
function checkWin(row, col, player) {
  const directions = [
    [0, 1],  // horizontale
    [1, 0],  // verticale
    [1, 1],  // diagonale descendante
    [1, -1], // diagonale montante
  ];

  for (let i = 0; i < directions.length; i++) {
    const dr = directions[i][0];
    const dc = directions[i][1];

    // On compte dans un sens, puis dans le sens opposé,
    // + 1 pour le pion central qu'on vient de poser
    const count1 = countDirection(row, col, dr, dc, player);
    const count2 = countDirection(row, col, -dr, -dc, player);
    const total = count1 + count2 + 1;

    if (total >= 4) {
      return true; // alignement trouvé, victoire !
    }
  }

  return false; // aucune des 4 directions n'a donné d'alignement de 4
}

// Premier affichage du plateau (vide) au chargement de la page
render();