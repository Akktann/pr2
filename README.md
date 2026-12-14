# Guess the Author (Угадай автора)

A quote quiz game built with plain HTML, CSS and vanilla JavaScript. The player sees a famous quote and must pick the right author out of four options. The site also has a quote browser with search. Quotes are loaded from a public API.

> The user interface is in Russian. The quotes are in English.

## Features

- **Quiz game**: 10 rounds, 4 answer options per question, one quote per author in a game.
- **Instant feedback**: a correct answer is highlighted green; a wrong answer is red and the real author is shown.
- **Score and streak**: the current score and the series of correct answers are shown during the game.
- **Progress bar**: shows how far the player is in the game.
- **Keyboard support**: keys `1`–`4` choose an answer.
- **Result screen**: a rating text depending on the score (90%+ "Знаток цитат!", 60%+ "Хороший результат", otherwise "Есть куда расти").
- **Best score**: saved in `localStorage` (key `guess-author-best`).
- **Quote browser**: view all loaded quotes, search by quote text or author name, load more with the "Показать ещё" button (20 quotes at a time).
- **Loading and error states**: the Play button is disabled until the quotes are loaded; if the API fails, the game uses built-in quotes and shows the reason in red.
- **Responsive design**: answer options become one column on screens narrower than 560px.

## API used

[DummyJSON Quotes](https://dummyjson.com/docs/quotes) — free, no API key required.

```
GET https://dummyjson.com/quotes?limit=0
```

`limit=0` returns all quotes (about 1400) in a single request. Response format:

```json
{
  "quotes": [{ "id": 1, "quote": "...", "author": "..." }],
  "total": 1454,
  "skip": 0,
  "limit": 0
}
```

How the API is used:

1. One request is sent when the page loads, with a 15 second timeout (`AbortController`).
2. Quotes longer than 150 characters are filtered out.
3. If the request fails, times out, or there are fewer than 10 distinct authors, the game switches to 13 built-in quotes (the `FALLBACK` array) so it still works offline.

## Technologies

- HTML5
- CSS3 (custom properties, flexbox, grid, media queries)
- JavaScript (ES6+, `fetch`, `async/await`, `localStorage`)
- Google Fonts: Playfair Display and Inter

No frameworks, no libraries, no build step, no API keys.

## Installation and launch

You need any modern browser and one of the options below. Do not open `index.html` by double-clicking: loading data from the API works best from a local server.

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```
2. Start a local server using **one** of these ways:

   **Option A: VS Code Live Server**
   - Install the "Live Server" extension.
   - Open the project folder in VS Code, right-click `index.html` and choose "Open with Live Server".

   **Option B: Python**
   ```bash
   python -m http.server 8000
   ```
   Then open <http://localhost:8000> in your browser.

An internet connection is needed to load quotes from the API and fonts from Google Fonts. Without it, the game still works with the built-in quotes.

## How to play

1. Wait for the message "Загружено цитат" on the start screen and press **Играть**.
2. Read the quote and choose the author (click or press `1`–`4`).
3. Press **Далее** to go to the next question.
4. After 10 questions, see your result and best score. Press **Играть снова** to try again.

To read quotes without playing, press **Просмотр цитат** on the start screen and use the search field.

## Project structure

```
.
├── index.html   # page markup: start, game, result and quote browser screens
├── style.css    # styles, colors are CSS variables at the top of the file
├── script.js    # API request, game logic, quote browser, localStorage
└── README.md
```

Main functions in `script.js`:

| Function | Purpose |
|---|---|
| `loadPool()` | loads quotes from the API, falls back to built-in quotes |
| `shuffle()` | Fisher-Yates shuffle |
| `buildQuestions()` | creates 10 questions with 3 wrong authors + the right one |
| `startGame()`, `showQuestion()`, `answer()`, `next()`, `finish()` | game flow |
| `openBrowse()`, `applySearch()`, `showMore()` | quote browser |
| `getBest()`, `saveBest()` | best score in `localStorage` |

## Security note

All quotes and author names are inserted into the page with `textContent`, not `innerHTML`, so data from the API cannot inject HTML or scripts.

## Screenshots

Add screenshots to a `screenshots/` folder and link them here:

| Start screen | Game | Result | Quote browser |
|---|---|---|---|
| ![start](screenshots/start.png) | ![game](screenshots/game.png) | ![result](screenshots/result.png) | ![browse](screenshots/browse.png) |

## Demo

Live version: `https://<your-username>.github.io/<your-repo>/` (GitHub Pages)

## Author

Your Name — college IT student, API project.

## License

Educational project.
