<img src="assets/icon.svg" width="64" height="64" alt="">

# contaminacion

Interactive lessons that teach a beginner to build a full website about pollution.

## Start

Open `course/index.html` in a browser, or run:

```sh
npm start
```

The course needs no installation and works without the internet. The steps on the real computer need Linux, VS Code, and the internet.

## The 19 lessons

| Part | Subjects |
| --- | --- |
| Start | How a website works, Node, the terminal |
| The page | HTML, CSS |
| JavaScript | JavaScript in the page, variables, functions, lists, events |
| React | Vite, components, props, state |
| The backend | Express, an API, a form, SQLite |
| Next level | TypeScript, Git, next steps |

Each lesson has an explanation, steps for the real computer, a question, and a note for the teacher. Most lessons also have an editor that checks the answer. The browser saves the code and the progress.

The student builds the website in `~/pollution-site`, outside this repository. The student installs Node, writes each file, and types the code. No template is used. Only boring parts have a Copy button.

## Change the course

| File | Content |
| --- | --- |
| `course/lessons.js` | All text, exercises, and answers |
| `course/app.js` | Draws the lessons |
| `course/runners.js` | Runs the code of the student |
| `course/vendor/` | React, Sucrase, and SQLite for the editors. `npm run build:vendor` makes them |

Run the tests before each commit. They need Google Chrome, and ports 3000 and 5173 must be free.

```sh
npm install
npm run check
```

`test:lessons` checks each exercise. `test:follow` does all the steps for the real computer in a temporary folder and uses the finished website.
