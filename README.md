# Check Once

A to-do app built with HTML, CSS and vanilla JavaScript.
Tagline: "Do it once. Check it off."

Live app: https://sanmathi0609.github.io/check-once/

## Features
- Add, complete, delete and edit (double-click) tasks
- Priority levels and due dates with overdue warning
- Filters (All / Active / Done) and search
- Progress bar and remaining-task counter
- Undo delete, Clear completed, Export to JSON
- Dark/light theme, remembered between visits
- Time-based greeting

## How data is saved and loaded
All tasks are kept in one array called `tasks`. Every time something
changes, `save()` converts the array to text with `JSON.stringify` and
stores it in localStorage under the key `checkonce_tasks`.
When the page opens, `load()` reads that text and converts it back with
`JSON.parse`, inside a try/catch so corrupted data never breaks the app
(it just starts with an empty list). The page is then redrawn from the
array by `render()`. The theme choice is stored separately under
`checkonce_theme`.

## Safety
User text is displayed with `textContent`, never `innerHTML`.

## Run locally
Open `index.html` with VS Code Live Server.