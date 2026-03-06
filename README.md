# Raumschach — 3D Space Chess

Веб-реализация **Raumschach** (нем. «космические шахматы») — классического варианта трёхмерных шахмат на доске 5×5×5, изобретённого Фердинандом Мааком в 1907 году.

![Raumschach](https://img.shields.io/badge/Chess-3D%20Variant-58a6ff?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## Игровой процесс

- **Доска**: 5 горизонтальных уровней (A–E), по 25 клеток на каждом — всего 125 клеток
- **Белые** начинают на уровнях A и B
- **Чёрные** — на уровнях D и E
- **Уровень C** пустой в начале игры

## Фигуры и ходы

| Фигура | Обозначение | Ход |
|--------|-------------|-----|
| **Король** | K | Как ферзь, на 1 клетку (26 направлений) |
| **Ферзь** | Q | Ладья + Слон + Единорог |
| **Ладья** | R | По линиям (ранг, файл, вертикальный столбец) |
| **Слон** | B | По диагоналям в координатных плоскостях |
| **Единорог** | U | По 3D-диагоналям (пространственные диагонали) |
| **Конь** | N | L-образный ход (0,1,2) в плоскостях |
| **Пешка** | P | Вперёд/вверх (белые) или вперёд/вниз (чёрные) |

## Особенности правил

- Нет рокировки
- Нет двойного хода пешки и взятия на проходе
- Пешки превращаются в ферзя на последней горизонтали
- Цель — поставить мат королю противника

## Запуск

Откройте `index.html` в браузере или используйте локальный сервер:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .
```

Затем перейдите по адресу `http://localhost:8000`.

## Технологии

- HTML5, CSS3, Vanilla JavaScript
- Без внешних зависимостей

## Ссылки

- [Raumschach на Chess Variants](https://www.chessvariants.org/3d.dir/3d5.html)
- [Wikipedia: Raumschach](https://en.wikipedia.org/wiki/Raumschach)

## Публикация на GitHub

```bash
cd raumschach
git init
git add .
git commit -m "Initial commit: Raumschach 3D Space Chess"
git branch -M main
git remote add origin https://github.com/ВАШ_USERNAME/raumschach.git
git push -u origin main
```

Создайте репозиторий на [GitHub](https://github.com/new) перед выполнением `git push`.

### GitHub Pages

Включите GitHub Pages в настройках репозитория (Settings → Pages → Source: main branch). Игра будет доступна по адресу `https://ВАШ_USERNAME.github.io/raumschach/`.

## Лицензия

MIT
