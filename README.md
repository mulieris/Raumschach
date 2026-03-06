# Raumschach — 3D Space Chess

A browser implementation of **Raumschach** (German for "space chess") — the classic 3D chess variant on a 5×5×5 board, invented by Ferdinand Maack in 1907.

![Raumschach](https://img.shields.io/badge/Chess-3D%20Variant-58a6ff?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## Gameplay

- **Board**: 5 horizontal levels (A–E), 25 cells each — 125 cells in total
- **White** starts on levels A and B
- **Black** starts on levels D and E
- **Level C** is empty at the start

## Pieces and moves

| Piece    | Symbol | Move |
|----------|--------|------|
| **King**   | K | Like the Queen, one square (26 directions) |
| **Queen**  | Q | Rook + Bishop + Unicorn |
| **Rook**   | R | Along lines (rank, file, vertical column) |
| **Bishop** | B | Along diagonals in coordinate planes |
| **Unicorn**| U | Along 3D diagonals (space diagonals) |
| **Knight** | N | L-shaped (0,1,2) leap within planes |
| **Pawn**   | P | Forward/up (White) or forward/down (Black) |

## Rules

- No castling
- No pawn double-step or en passant
- Pawns promote to Queen on the last rank
- Objective: checkmate the opponent’s King

## Run locally

Open `index.html` in a browser or use a local server:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .
```

Then go to `http://localhost:8000`.

## Tech stack

- HTML5, CSS3, Vanilla JavaScript
- No external dependencies

## Links

- [Raumschach on Chess Variants](https://www.chessvariants.org/3d.dir/3d5.html)
- [Wikipedia: Raumschach](https://en.wikipedia.org/wiki/Raumschach)

Enable **GitHub Pages** (Settings → Pages → main branch) to play at `https://mulieris.github.io/Raumschach/`.

## License

MIT
