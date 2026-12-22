// All course content is in this file. app.js draws it.
//
// Block types:
//   { p }                        paragraph (HTML allowed)
//   { h }                        heading
//   { code, lang }               example that the student only reads
//   { table: { head, rows } }    small table
//   { request: true }            animated request diagram
//   { play }                     editor with an exercise
//   { computer: [steps] }        steps for the real computer. The student types the code.
//                                If a file is not new, the page shows only what changes.
//                                boring: true gives the step a Copy button.
//                                manual: true tells the tests not to run the command.
//   { trouble: [[problem, fix]] }
//   { quiz: { q, options, answer, why } }   answer is an index
//
// A check function returns true, or a hint as text.

const HELLO_REACT_CSS = `body {
  font-family: sans-serif;
  max-width: 600px;
  margin: 40px auto;
  padding: 0 16px;
  background: #eef6f8;
}

.card {
  background: white;
  padding: 16px;
  margin-bottom: 12px;
  border-radius: 8px;
}`

window.PARTS = ['Start', 'The page', 'JavaScript', 'React', 'The backend', 'Next level']

window.LESSONS = [
  // ───────────────────────────── Start
  {
    id: 'how-it-works',
    part: 0,
    title: 'How a website works',
    goal: 'Know what the frontend, the backend, and the database do.',
    blocks: [
      { p: 'A website is a conversation between two programs. The <b>browser</b> is the program on your computer. It asks for something. The <b>server</b> is a program on another computer. It answers.' },
      { p: 'Press the button. Follow one question from the browser to the database and back.' },
      { request: true },
      { h: 'The two sides have names' },
      { p: 'The <b>frontend</b> is everything that the visitor sees and touches. It runs in the browser. The <b>backend</b> is the server and the database. The visitor never sees it.' },
      { h: 'The tools you will use' },
      { p: 'You will build a site about air pollution. You will meet each tool alone first, with a Hello World. Then you will connect them.' },
      {
        table: {
          head: ['Tool', 'Its job', 'Why we use it'],
          rows: [
            ['HTML', 'The content of the page', 'Every website uses it'],
            ['CSS', 'The look of the page', 'Every website uses it'],
            ['JavaScript', 'The behavior', 'The programming language that browsers run'],
            ['React', 'Builds the page from small pieces', 'Very common in frontend jobs'],
            ['Node and Express', 'The server', 'You use JavaScript again, not a second language'],
            ['SQLite', 'The database', 'A real database in one file, with no setup'],
            ['TypeScript', 'JavaScript with extra checks', 'Many professional teams use it. You learn it last'],
          ],
        },
      },
      { p: 'Flask and Django are also good backends. They use Python. That means a second language on day one, so this course does not use them.' },
      {
        quiz: {
          q: 'You see a red button on a website. Which side draws it?',
          options: ['The frontend, in your browser', 'The backend, on the server', 'The database'],
          answer: 0,
          why: 'The browser draws everything that you see. The server only sends files and data.',
        },
      },
    ],
    teach: 'Ask her to name one website she uses. What does the frontend do there? What does the database remember?',
  },
  {
    id: 'hello-node',
    part: 0,
    title: 'Set up, and run your first program',
    goal: 'Install Node. Run a JavaScript file from the terminal.',
    blocks: [
      { p: 'A program is a text file with instructions. Something must read the file and do the instructions. For JavaScript, that something is <b>Node</b>.' },
      { p: 'This is a full program. <code>console.log</code> prints a message.' },
      {
        play: {
          kind: 'js',
          task: 'Run the program. Then change the message to <code>Hello, clean air!</code> and run it again.',
          files: { 'hello.js': `console.log('Hello, world!')` },
          solution: { 'hello.js': `console.log('Hello, clean air!')` },
          check: ({ logs }) => logs.some((l) => /hello,? clean air/i.test(l)) || 'Print the text Hello, clean air! Keep the quotes around it.',
        },
      },
      { h: 'Install Node yourself' },
      { p: 'Now you use the real computer. The <b>terminal</b> is a window where you type commands. A command is one line. Press <kbd>Enter</kbd> to run it.' },
      { p: 'In this course, <b>type the code and the commands</b>. Your fingers learn too. Only boring parts have a Copy button.' },
      {
        computer: [
          { text: 'Open <a href="https://nodejs.org/en/download" target="_blank" rel="noopener">nodejs.org/en/download</a>. Choose the version with <b>LTS</b>, for <b>Linux</b> and <b>x64</b>. Click <b>Standalone Binary (.tar.xz)</b>. LTS means that the version gets corrections for a long time.' },
          { text: 'Open the terminal. Press <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>T</kbd>.' },
          { text: 'Go to the folder with the download. <code>cd</code> means “change directory”. The sign <code>~</code> means your home folder.', cmd: 'cd ~/Downloads', manual: true },
          { text: 'Look at the files in this folder. Find the name that starts with <code>node-v</code>.', cmd: 'ls', manual: true },
          { text: 'The download is a compressed file. Open it. The star means “any text here”, so you do not type the version.', cmd: 'tar -xf node-v*-linux-x64.tar.xz', manual: true },
          { text: 'Move the new folder to your home folder, with the name <code>node</code>.', cmd: 'mv node-v*-linux-x64 ~/node', manual: true },
          { text: 'The terminal does not know where Node is. The <b>PATH</b> is its list of folders with programs. This line adds your folder to the list. It is easy to make a mistake here, so you can copy it.', cmd: `echo 'export PATH="$HOME/node/bin:$PATH"' >> ~/.zshrc`, manual: true, boring: true },
          { text: 'Close the terminal. Open a new one. Ask it where Node is.', cmd: 'which node', expect: 'A path that ends with /node/bin/node', manual: true },
          { text: 'Ask Node for its version.', cmd: 'node -v', expect: 'v26, or a higher number', manual: true },
          { text: 'Check npm. It comes with Node. It installs code that other people wrote.', cmd: 'npm -v', expect: 'A version number', manual: true },
        ],
      },
      { p: 'You installed a program without an installer. An installation is only this: put the files in a folder, and tell the computer where they are.' },
      { h: 'Run your first program' },
      {
        computer: [
          { text: 'Make a folder for your website. It is empty. You will write each file in it.', cmd: 'mkdir ~/pollution-site' },
          { text: 'Go into the folder.', cmd: 'cd ~/pollution-site' },
          { text: 'Open the folder in the VS Code editor. The dot means “this folder”. If VS Code is not installed, get it from <a href="https://code.visualstudio.com" target="_blank" rel="noopener">code.visualstudio.com</a>.', cmd: 'code .', manual: true },
          { text: 'In VS Code, make a new file named <code>hello.js</code>. Type this line. Save with <kbd>Ctrl</kbd> + <kbd>S</kbd>.', file: 'hello.js', code: `console.log('Hello, world!')` },
          { text: 'Go back to the terminal. Tell Node to run the file.', cmd: 'node hello.js', expect: 'Hello, world!' },
        ],
      },
      {
        trouble: [
          ['The terminal says <code>node: command not found</code>', 'Close the terminal and open a new one. Then run <code>ls ~/node/bin</code>. You must see <code>node</code> in the list. If your terminal uses bash and not zsh, use <code>~/.bashrc</code> in the PATH command.'],
          ['<code>which node</code> shows <code>/usr/bin/node</code>', 'The computer had a different Node before. The PATH line is not active. Open a new terminal. Then look at the last line of the file <code>~/.zshrc</code>.'],
          ['Node says <code>Cannot find module</code>', 'The terminal is in the wrong folder, or the file is not saved. Run <code>pwd</code> to see the folder. Run <code>ls</code> to see its files.'],
        ],
      },
      {
        quiz: {
          q: 'What does <code>node hello.js</code> do?',
          options: ['It creates the file hello.js', 'It runs the instructions in hello.js', 'It opens hello.js in the browser'],
          answer: 1,
          why: 'Node reads the file and does each instruction, from top to bottom.',
        },
      },
    ],
    teach: 'Keep your hands away from the keyboard. She types every command. Before each Enter, ask her what will happen.',
  },

  // ───────────────────────────── The page
  {
    id: 'hello-website',
    part: 1,
    title: 'Hello World website',
    goal: 'Make a web page and open it in the browser.',
    blocks: [
      { p: 'A web page is also a text file. The language is <b>HTML</b>. HTML puts content inside <b>tags</b>.' },
      { code: `<h1>Hello, world!</h1>`, lang: 'html' },
      { p: 'The tag <code>&lt;h1&gt;</code> starts a main heading. The tag <code>&lt;/h1&gt;</code> ends it. The slash means “end”.' },
      {
        play: {
          kind: 'web',
          task: 'Change the heading to <code>Hello, clean air!</code> The page on the right changes while you type.',
          files: { 'index.html': `<h1>Hello, world!</h1>` },
          solution: { 'index.html': `<h1>Hello, clean air!</h1>` },
          check: ({ doc }) => /clean air/i.test(doc.querySelector('h1')?.textContent ?? '') || 'Write Hello, clean air! between <h1> and </h1>.',
        },
      },
      { h: 'Now do it on the real computer' },
      { p: 'A full HTML file has a few more lines. The <code>head</code> has information about the page. The <code>body</code> has what the visitor sees.' },
      {
        computer: [
          { text: 'In VS Code, make the file <code>index.html</code>.', file: 'index.html', code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Air pollution</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
  </body>
</html>` },
          { text: 'Open the file in the browser.', cmd: 'xdg-open index.html', expect: 'The browser shows your heading.' },
          { text: 'Change the heading in VS Code. Save. Reload the browser with <kbd>F5</kbd>.' },
        ],
      },
      { trouble: [['The page does not change', 'Save the file first. VS Code shows a dot in the tab when a file is not saved.']] },
      {
        quiz: {
          q: 'Where do you put text that the visitor must see on the page?',
          options: ['In the head', 'In the body', 'After <code>&lt;/html&gt;</code>'],
          answer: 1,
          why: 'The body has the visible content. The head has information such as the name of the browser tab.',
        },
      },
    ],
    teach: 'This loop is the job: change, save, reload, look. Let her do it five times.',
  },
  {
    id: 'html',
    part: 1,
    title: 'HTML: the content',
    goal: 'Use headings, paragraphs, lists, and links.',
    blocks: [
      { p: 'You do not need to memorize all tags. These do most of the work.' },
      {
        table: {
          head: ['Tag', 'Use'],
          rows: [
            ['<code>&lt;h1&gt;</code> to <code>&lt;h6&gt;</code>', 'Headings, from most important to least important'],
            ['<code>&lt;p&gt;</code>', 'A paragraph'],
            ['<code>&lt;ul&gt;</code> and <code>&lt;li&gt;</code>', 'A list, and each item in the list'],
            ['<code>&lt;a href="..."&gt;</code>', 'A link'],
            ['<code>&lt;img src="..." alt="..."&gt;</code>', 'A picture. The alt text describes it for people who cannot see it'],
            ['<code>&lt;div&gt;</code>', 'A box that groups other tags'],
          ],
        },
      },
      { p: 'The part <code>href="..."</code> is an <b>attribute</b>. An attribute gives more information to a tag.' },
      {
        play: {
          kind: 'web',
          task: 'Add two items to the list: <code>Factories</code> and <code>Wildfires</code>. Then add a paragraph with your own words below the list.',
          files: { 'index.html': `<h1>Air pollution</h1>
<p>Small particles in the air can damage our health.</p>

<h2>Where does it come from?</h2>
<ul>
  <li>Cars and trucks</li>
</ul>` },
          solution: { 'index.html': `<h1>Air pollution</h1>
<p>Small particles in the air can damage our health.</p>

<h2>Where does it come from?</h2>
<ul>
  <li>Cars and trucks</li>
  <li>Factories</li>
  <li>Wildfires</li>
</ul>
<p>We can use the bus or a bicycle.</p>` },
          check: ({ doc }) => {
            if (doc.querySelectorAll('ul > li').length < 3) return 'The list needs three <li> items inside the <ul>.'
            return doc.querySelectorAll('p').length >= 2 || 'The list is correct. Now add a new <p> below it.'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Write the content in <code>index.html</code>. Save. Reload the browser.', file: 'index.html', code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Air pollution</title>
  </head>
  <body>
    <h1>Air pollution</h1>
    <p>Small particles in the air can damage our health.</p>

    <h2>Where does it come from?</h2>
    <ul>
      <li>Cars and trucks</li>
      <li>Factories</li>
      <li>Wildfires</li>
    </ul>

    <p>
      In 2019, 99% of people lived in places with air
      that did not meet the WHO guidelines.
      <a href="https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health">Read the source</a>
    </p>
  </body>
</html>` },
        ],
      },
      { p: 'Always show where a fact comes from. The WHO is the World Health Organization.' },
      {
        quiz: {
          q: 'Which line makes a correct link?',
          options: ['<code>&lt;a&gt;https://who.int&lt;/a&gt;</code>', '<code>&lt;link&gt;WHO&lt;/link&gt;</code>', '<code>&lt;a href="https://who.int"&gt;WHO&lt;/a&gt;</code>'],
          answer: 2,
          why: 'The address goes in the href attribute. The words between the tags are what the visitor clicks.',
        },
      },
    ],
    teach: 'Ask her to choose the topic: air, water, plastic, or noise. The site is better if she cares about it.',
  },
  {
    id: 'css',
    part: 1,
    title: 'CSS: the look',
    goal: 'Change colors, spaces, and sizes.',
    blocks: [
      { p: 'HTML says what something is. <b>CSS</b> says how it looks. A CSS rule has two parts: <b>which</b> elements, and <b>what</b> to change.' },
      { code: `h1 {
  color: darkblue;
}`, lang: 'css' },
      { p: 'To change only some elements, give them a <b>class</b> in the HTML: <code>class="card"</code>. In the CSS, write a dot before the name: <code>.card</code>.' },
      {
        play: {
          kind: 'web',
          task: 'Open the <code>style.css</code> tab. Give the card a <code>background</code> of <code>white</code> and a <code>padding</code> of <code>20px</code>.',
          open: 'style.css',
          files: {
            'index.html': `<h1>Air pollution</h1>
<div class="card">
  <h2>Cars and trucks</h2>
  <p>Exhaust gas has small particles.</p>
</div>`,
            'style.css': `body {
  font-family: sans-serif;
  background: lightblue;
}

.card {
  border-radius: 8px;
}`,
          },
          solution: {
            'style.css': `body {
  font-family: sans-serif;
  background: lightblue;
}

.card {
  border-radius: 8px;
  background: white;
  padding: 20px;
}`,
          },
          check: ({ doc, win }) => {
            const card = doc.querySelector('.card')
            if (!card) return 'Keep the element with class="card" in the HTML.'
            const style = win.getComputedStyle(card)
            if (style.backgroundColor !== 'rgb(255, 255, 255)') return 'Add background: white; inside the .card { } braces.'
            return parseFloat(style.paddingTop) >= 20 || 'The color is correct. Now add padding: 20px; to the same rule.'
          },
        },
      },
      { p: '<b>Padding</b> is the space inside a box. <b>Margin</b> is the space outside a box. Change both and look at the difference.' },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Make a new file named <code>style.css</code>.', file: 'style.css', code: `body {
  font-family: sans-serif;
  max-width: 600px;
  margin: 40px auto;
  padding: 0 16px;
  background: #eef6f8;
}

h1 {
  color: #0b4f6c;
}

.card {
  background: white;
  padding: 20px;
  border-radius: 8px;
}` },
          { text: 'Connect it to the page in <code>index.html</code>. The new parts are the <code>link</code> line and the <code>div</code>.', file: 'index.html', code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Air pollution</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Air pollution</h1>
    <p>Small particles in the air can damage our health.</p>

    <div class="card">
      <h2>Where does it come from?</h2>
      <ul>
        <li>Cars and trucks</li>
        <li>Factories</li>
        <li>Wildfires</li>
      </ul>
    </div>
  </body>
</html>` },
          { text: 'Reload the browser. Then right-click the heading and select <b>Inspect</b>. The browser shows the HTML and CSS of any page.' },
        ],
      },
      { trouble: [['The page has no colors', 'Look at the link line. The name in href must be the same as the file name. The two files must be in the same folder.']] },
      {
        quiz: {
          q: 'The HTML has <code>class="warning"</code>. How do you select it in CSS?',
          options: ['<code>warning { }</code>', '<code>.warning { }</code>', '<code>class.warning = </code>'],
          answer: 1,
          why: 'A dot before the name means “every element with this class”.',
        },
      },
    ],
    teach: 'Let her pick ugly colors. She learns more when she experiments than when she copies.',
  },

  // ───────────────────────────── JavaScript
  {
    id: 'hello-js-page',
    part: 2,
    title: 'Hello World JavaScript in the page',
    goal: 'Change a page with JavaScript.',
    blocks: [
      { p: 'You ran JavaScript with Node. The browser runs JavaScript too. In the browser, JavaScript can also change the page.' },
      { code: `const message = document.querySelector('#message')
message.textContent = 'Hello from JavaScript!'`, lang: 'js' },
      { p: 'Line 1 finds the element with <code>id="message"</code>. It uses the same selectors as CSS. A <code>#</code> means “id”. Line 2 replaces its text.' },
      {
        play: {
          kind: 'web',
          task: 'In <code>script.js</code>, change the text of the message to <code>Hello from JavaScript!</code> Then press Run.',
          open: 'script.js',
          files: {
            'index.html': `<h1>Air pollution</h1>
<p id="message">Loading...</p>`,
            'script.js': `const message = document.querySelector('#message')

// Write your line below.
`,
          },
          solution: { 'script.js': `const message = document.querySelector('#message')

// Write your line below.
message.textContent = 'Hello from JavaScript!'
` },
          check: ({ doc, src }) => {
            if (!/textContent/.test(src['script.js'])) return 'Use message.textContent = and then the text in quotes.'
            return /hello from javascript/i.test(doc.querySelector('#message')?.textContent ?? '') || 'The text must be Hello from JavaScript!'
          },
        },
      },
      { p: 'A line that starts with <code>//</code> is a <b>comment</b>. The computer ignores it. Comments are for people.' },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Make a new file named <code>script.js</code>.', file: 'script.js', code: `const message = document.querySelector('#message')
message.textContent = 'Hello from JavaScript!'
console.log('The script works!')` },
          { text: 'In <code>index.html</code>, add these two lines immediately before <code>&lt;/body&gt;</code>. Save and reload.', edit: ['index.html', '  </body>'], code: `    <p id="message">Loading...</p>
    <script src="script.js"></script>
` },
          { text: 'Press <kbd>F12</kbd> and open the <b>Console</b> tab. Your <code>console.log</code> message is there. Errors also appear there, in red.', expect: 'The script works!' },
        ],
      },
      { trouble: [['The console says <code>Cannot set properties of null</code>', 'JavaScript did not find the element. Check the id. Also check that the script line is below the paragraph.']] },
      {
        quiz: {
          q: 'Where does <code>console.log</code> show its message when the code runs in a web page?',
          options: ['In the page, below the heading', 'In the browser console (F12)', 'In the terminal'],
          answer: 1,
          why: 'With Node, messages go to the terminal. In a page, messages go to the browser console.',
        },
      },
    ],
    teach: 'Make an error on purpose. Read the red message together. Errors are information, not failure.',
  },
  {
    id: 'variables',
    part: 2,
    title: 'Variables',
    goal: 'Save a value with a name and use it later.',
    blocks: [
      { p: 'A <b>variable</b> is a name for a value. Use <code>const</code> to create one. Use <code>let</code> only when the value must change later.' },
      { code: `const place = 'North Park'   // text, called a string
const pm25 = 9               // a number
const isRaining = false      // true or false, called a boolean

let visitors = 0
visitors = visitors + 1      // now it is 1`, lang: 'js' },
      { p: '<b>PM2.5</b> means very small particles in the air. The unit is micrograms per cubic meter (µg/m³). A lower number is cleaner air. All the numbers and places in these exercises are invented examples.' },
      { h: 'Put a variable inside text' },
      { p: 'Use backticks <code>`</code> and not quotes. Then write the variable inside <code>${ }</code>. The backtick key is usually near the top left of the keyboard.' },
      { code: "console.log(`The air in ${place} has ${pm25} µg/m³`)", lang: 'js' },
      {
        play: {
          kind: 'js',
          task: 'Create a variable <code>pm25</code> with the value <code>12</code>. Then print: <code>Main Street has 12 µg/m³</code>. Use both variables in the text.',
          files: { 'air.js': `const place = 'Main Street'

console.log(\`\${place} has ...\`)` },
          solution: { 'air.js': `const place = 'Main Street'
const pm25 = 12

console.log(\`\${place} has \${pm25} µg/m³\`)` },
          check: ({ logs, src }) => {
            const code = src['air.js']
            if (!/(const|let)\s+pm25\s*=\s*12\b/.test(code)) return 'Create the variable: const pm25 = 12'
            if (!/\$\{\s*pm25\s*\}/.test(code)) return 'Use ${pm25} inside the text.'
            return logs.some((l) => /Main Street has 12/.test(l)) || 'The output must start with Main Street has 12'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Make a new file named <code>air.js</code>.', file: 'air.js', code: `const place = 'Main Street'
const pm25 = 12

console.log(\`\${place} has \${pm25} µg/m³\`)` },
          { text: 'Run it with Node.', cmd: 'node air.js', expect: 'Main Street has 12 µg/m³' },
          { text: 'Try to change a <code>const</code>. Add <code>pm25 = 20</code> at the end and run the file. Read the error. Then remove the line.' },
        ],
      },
      {
        quiz: {
          q: 'What does this print? <code>console.log(\'pm25\')</code>',
          options: ['12', 'pm25', 'An error'],
          answer: 1,
          why: 'Quotes make it text. Without quotes, JavaScript looks for a variable with that name.',
        },
      },
    ],
    teach: 'Before each run, ask: “What do you think it will print?” The prediction is the lesson.',
  },
  {
    id: 'functions',
    part: 2,
    title: 'Functions and decisions',
    goal: 'Write a function that makes a decision.',
    blocks: [
      { p: 'A <b>function</b> is a small machine. You put something in. It gives something back. <code>return</code> is the word for “give back”.' },
      { code: `function double(number) {
  return number * 2
}

console.log(double(4))   // 8`, lang: 'js' },
      { p: 'Use <code>if</code> to make a decision. The code inside the braces runs only when the condition is true.' },
      { code: `if (pm25 > 15) {
  return 'High'
}
return 'OK'`, lang: 'js' },
      { p: 'Why 15? The WHO guideline for one day is 15 µg/m³ of PM2.5.' },
      {
        play: {
          kind: 'js',
          task: 'Finish the function. It must return <code>High</code> when <code>pm25</code> is more than 15. If not, it must return <code>OK</code>.',
          files: { 'air.js': `function getLevel(pm25) {
  // Write the if here.
  return 'OK'
}

console.log(getLevel(9))    // must print OK
console.log(getLevel(28))   // must print High` },
          solution: { 'air.js': `function getLevel(pm25) {
  if (pm25 > 15) {
    return 'High'
  }
  return 'OK'
}

console.log(getLevel(9))    // must print OK
console.log(getLevel(28))   // must print High
console.log(getLevel(15))   // must print OK` },
          probe: `[getLevel(9), getLevel(15), getLevel(16), getLevel(28)]`,
          check: ({ probe }) => {
            if (!probe) return 'Keep the function name getLevel.'
            if (probe[3] !== 'High') return 'getLevel(28) must return High. Put an if before the last return.'
            if (probe[0] !== 'OK') return 'getLevel(9) must return OK.'
            return (probe[1] === 'OK' && probe[2] === 'High') || 'Look at the limit. 15 is OK. 16 is High. Use > 15.'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Change <code>air.js</code>.', file: 'air.js', code: `function getLevel(pm25) {
  if (pm25 > 15) {
    return 'High'
  }
  return 'OK'
}

console.log(getLevel(9))
console.log(getLevel(28))` },
          { text: 'Run it.', cmd: 'node air.js', expect: 'OK\nHigh' },
        ],
      },
      {
        quiz: {
          q: 'What does <code>getLevel(15)</code> return?',
          options: ['High', 'OK', 'Nothing'],
          answer: 1,
          why: '15 is not more than 15, so the if does not run. To include 15, you write >= and not >.',
        },
      },
    ],
    teach: 'Ask her to add a third level, Very high, for more than 50. Do not help for the first two minutes.',
  },
  {
    id: 'lists',
    part: 2,
    title: 'Objects and lists',
    goal: 'Keep many values together and use each one.',
    blocks: [
      { p: 'An <b>object</b> groups values about one thing. An <b>array</b> is a list. Most websites are lists of objects: posts, products, messages.' },
      { code: `const reading = { place: 'North Park', pm25: 9 }
console.log(reading.place)      // North Park

const places = ['North Park', 'Main Street']
console.log(places[0])          // North Park. Counting starts at 0.
console.log(places.length)      // 2`, lang: 'js' },
      { p: 'Two tools work on every list. <code>filter</code> keeps some items. <code>map</code> changes each item into something new. React uses <code>map</code> all the time.' },
      { code: `const numbers = [5, 20, 40]
numbers.filter((n) => n > 15)   // [20, 40]
numbers.map((n) => n * 2)       // [10, 40, 80]`, lang: 'js' },
      { p: 'The part <code>(n) => n * 2</code> is a short function. Read the arrow as “gives”. n gives n times 2.' },
      {
        play: {
          kind: 'js',
          task: 'Use <code>filter</code> to create <code>highReadings</code>. It must have only the readings with <code>pm25</code> more than 15.',
          files: { 'air.js': `const readings = [
  { place: 'North Park', pm25: 9 },
  { place: 'Main Street', pm25: 28 },
  { place: 'River School', pm25: 17 },
]

const highReadings = readings

console.log(highReadings.map((reading) => reading.place))` },
          solution: { 'air.js': `const readings = [
  { place: 'North Park', pm25: 9 },
  { place: 'Main Street', pm25: 28 },
  { place: 'River School', pm25: 17 },
]

const highReadings = readings.filter((reading) => reading.pm25 > 15)

console.log(highReadings.map((reading) => reading.place))` },
          probe: `highReadings.map((r) => r.place).join()`,
          check: ({ probe, src }) => {
            if (!/\.filter\(/.test(src['air.js'])) return 'Write readings.filter( ... ) with a short function inside.'
            return probe === 'Main Street,River School' || 'The result must be Main Street and River School. Compare reading.pm25 with 15.'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Change <code>air.js</code>.', file: 'air.js', code: `const readings = [
  { place: 'North Park', pm25: 9 },
  { place: 'Main Street', pm25: 28 },
  { place: 'River School', pm25: 17 },
]

const highReadings = readings.filter((reading) => reading.pm25 > 15)

for (const reading of highReadings) {
  console.log(\`\${reading.place}: \${reading.pm25}\`)
}` },
          { text: 'Run it. The word <code>for</code> repeats the code for each item in the list.', cmd: 'node air.js', expect: 'Main Street: 28\nRiver School: 17' },
        ],
      },
      {
        quiz: {
          q: 'How do you get the first item of the list <code>places</code>?',
          options: ['<code>places[1]</code>', '<code>places[0]</code>', '<code>places.first</code>'],
          answer: 1,
          why: 'Lists in JavaScript start at 0. The second item is places[1].',
        },
      },
    ],
    teach: 'Use real objects. Put three cups on the table. Which ones does filter keep? What does map do to each cup?',
  },
  {
    id: 'events',
    part: 2,
    title: 'Make the page react to a click',
    goal: 'Connect a button to a function.',
    blocks: [
      { p: 'An <b>event</b> is something that happens: a click, a key, a page that loads. You tell the browser which function to run when it happens.' },
      { code: `button.addEventListener('click', () => {
  console.log('Clicked!')
})`, lang: 'js' },
      {
        play: {
          kind: 'web',
          task: 'When the visitor clicks the button, show <code>High</code> or <code>OK</code> in the result. The function <code>getLevel</code> is ready for you.',
          open: 'script.js',
          files: {
            'index.html': `<h1>Check the air</h1>
<label>PM2.5: <input id="pm25" type="number" value="28"></label>
<button id="check">Check</button>
<p id="result"></p>`,
            'script.js': `const input = document.querySelector('#pm25')
const button = document.querySelector('#check')
const result = document.querySelector('#result')

function getLevel(pm25) {
  if (pm25 > 15) {
    return 'High'
  }
  return 'OK'
}

button.addEventListener('click', () => {
  // The text from an input is a string. Number() changes it.
  const pm25 = Number(input.value)

  // Show the level in the result.
})`,
          },
          solution: { 'script.js': `const input = document.querySelector('#pm25')
const button = document.querySelector('#check')
const result = document.querySelector('#result')

function getLevel(pm25) {
  if (pm25 > 15) {
    return 'High'
  }
  return 'OK'
}

button.addEventListener('click', () => {
  // The text from an input is a string. Number() changes it.
  const pm25 = Number(input.value)

  // Show the level in the result.
  result.textContent = getLevel(pm25)
})` },
          check: ({ doc }) => {
            const input = doc.querySelector('#pm25')
            const button = doc.querySelector('#check')
            const result = doc.querySelector('#result')
            if (!input || !button || !result) return 'Keep the input, the button, and the result in the HTML.'
            const old = input.value
            const answer = (value) => { input.value = value; button.click(); return result.textContent.trim() }
            const high = answer('40')
            const ok = answer('5')
            input.value = old
            result.textContent = ''
            if (!high) return 'Nothing appears. Inside the click function, set result.textContent.'
            return (/high/i.test(high) && /ok/i.test(ok)) || 'Use getLevel(pm25) as the new text.'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Change <code>index.html</code>.', file: 'index.html', code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Air pollution</title>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Check the air</h1>
    <div class="card">
      <label>PM2.5: <input id="pm25" type="number" value="28"></label>
      <button id="check">Check</button>
      <p id="result"></p>
    </div>
    <script src="script.js"></script>
  </body>
</html>` },
          { text: 'Change <code>script.js</code>. Save and reload. Your page now does something.', file: 'script.js', code: `const input = document.querySelector('#pm25')
const button = document.querySelector('#check')
const result = document.querySelector('#result')

function getLevel(pm25) {
  if (pm25 > 15) {
    return 'High'
  }
  return 'OK'
}

button.addEventListener('click', () => {
  const pm25 = Number(input.value)
  result.textContent = getLevel(pm25)
})` },
        ],
      },
      { p: 'You now know the base of every website. React does the same work, but it is easier when the page becomes large.' },
      {
        quiz: {
          q: 'When does the function inside <code>addEventListener(\'click\', ...)</code> run?',
          options: ['When the page loads', 'Each time the visitor clicks', 'Only the first time'],
          answer: 1,
          why: 'You give the function to the browser. The browser runs it after each click.',
        },
      },
    ],
    teach: 'Ask her to explain the script to you, line by line. Stop at the first line she cannot explain.',
  },

  // ───────────────────────────── React
  {
    id: 'hello-react',
    part: 3,
    title: 'Hello World React',
    goal: 'Build a React project from an empty folder.',
    blocks: [
      { p: 'In React, you build a page from <b>components</b>. A component is a JavaScript function that returns what looks like HTML. That mix is named <b>JSX</b>.' },
      { code: `function App() {
  return <h1>Hello, world!</h1>
}`, lang: 'js' },
      { p: 'Inside JSX, braces <code>{ }</code> mean “use JavaScript here”. A component returns one element, so put a <code>&lt;div&gt;</code> around many elements.' },
      {
        play: {
          kind: 'react',
          task: 'Create a variable <code>topic</code> with the text <code>clean air</code>. Then show <code>Hello, clean air!</code> in the heading. Use <code>{topic}</code>.',
          files: { 'App.jsx': `function App() {
  return (
    <div>
      <h1>Hello, world!</h1>
    </div>
  )
}

export default App` },
          solution: { 'App.jsx': `function App() {
  const topic = 'clean air'

  return (
    <div>
      <h1>Hello, {topic}!</h1>
    </div>
  )
}

export default App` },
          check: ({ doc, src }) => {
            if (!/\{\s*topic\s*\}/.test(src['App.jsx'])) return 'Write {topic} inside the <h1>.'
            return /hello, clean air!/i.test(doc.querySelector('h1')?.textContent ?? '') || 'The heading must say Hello, clean air!'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      { p: 'Browsers do not understand JSX. <b>Vite</b> is a tool that changes it into normal JavaScript. It also reloads the page for you each time you save.' },
      { p: 'Many people start with a template that makes all the files. You will not. You will write each file, and you will know why it is there.' },
      {
        computer: [
          { text: 'Make a folder for the frontend, and a folder <code>src</code> inside it for your code.', cmd: 'cd ~/pollution-site\nmkdir client\nmkdir client/src\ncd client' },
          { text: 'Create <code>package.json</code>. It is the list of facts about your project. The second command says that you use modern <code>import</code> lines.', cmd: 'npm init -y\nnpm pkg set type=module' },
          { text: 'Install React. It has two packages: <code>react</code> has the components, and <code>react-dom</code> puts them on a page.', cmd: 'npm install react react-dom' },
          { text: 'Install Vite and its React plugin. <code>--save-dev</code> means “only for the work, not for the visitor”.', cmd: 'npm install --save-dev vite @vitejs/plugin-react' },
          { text: 'Look at the folder. npm put all the packages in <code>node_modules</code>. Never edit that folder. Then open <code>package.json</code> in VS Code and find your four packages.', cmd: 'ls' },
          { text: 'Make a short name for the start command. Now <code>npm run dev</code> means “run Vite”.', cmd: 'npm pkg set scripts.dev=vite' },
          { text: 'Tell Vite to use React. Make the file <code>client/vite.config.js</code>.', file: 'client/vite.config.js', code: `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})` },
          { text: 'Make the page: <code>client/index.html</code>. The body is almost empty. React will fill the <code>div</code>.', file: 'client/index.html', code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Air readings</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>` },
          { text: 'Write your component: <code>client/src/App.jsx</code>. The last line lets other files import it.', file: 'client/src/App.jsx', code: `function App() {
  const topic = 'clean air'

  return <h1>Hello, {topic}!</h1>
}

export default App` },
          { text: 'Connect the component and the page: <code>client/src/main.jsx</code>. It finds the <code>div</code> with the id <code>root</code>, and puts <code>App</code> in it.', file: 'client/src/main.jsx', code: `import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

const root = document.querySelector('#root')
createRoot(root).render(<App />)` },
          { text: 'Make <code>client/src/index.css</code>. You already know CSS, so you can copy this one.', file: 'client/src/index.css', code: HELLO_REACT_CSS, boring: true },
          { text: 'Start the project. This command does not end. It continues to work until you press <kbd>Ctrl</kbd> + <kbd>C</kbd>.', cmd: 'npm run dev', expect: 'Local: http://localhost:5173/', serve: 'client' },
          { text: 'Open <a href="http://localhost:5173" target="_blank" rel="noopener">http://localhost:5173</a>. The word <code>localhost</code> means “this computer”. Change the topic in <code>App.jsx</code> and save. The page changes immediately.' },
        ],
      },
      { trouble: [
        ['<code>http://localhost:5173</code> does not open', 'Check that <code>npm run dev</code> still runs in the terminal. Read the address that it prints. The number can be different.'],
        ['The page is white', 'Press <kbd>F12</kbd> and read the Console. Check the id <code>root</code> in <code>index.html</code>. Check each file name and each <code>import</code> line.'],
        ['npm says <code>Could not read package.json</code>', 'The terminal is in the wrong folder. Run <code>cd ~/pollution-site/client</code>.'],
      ] },
      {
        quiz: {
          q: 'What is a React component?',
          options: ['A CSS file', 'A function that returns JSX', 'A type of database'],
          answer: 1,
          why: 'It is a normal function. Its name must start with a capital letter.',
        },
      },
    ],
    teach: 'Ask her to follow the path with her finger: index.html loads main.jsx, main.jsx loads App.jsx, and App.jsx makes the heading.',
  },
  {
    id: 'props',
    part: 3,
    title: 'Components, props, and lists',
    goal: 'Write one component and use it many times.',
    blocks: [
      { p: 'A component can receive values. These values are named <b>props</b>. You give them like HTML attributes.' },
      { code: `function Reading({ place, pm25 }) {
  return <p>{place}: {pm25} µg/m³</p>
}

<Reading place="North Park" pm25={9} />`, lang: 'js' },
      { p: 'For a list, use <code>map</code>. You know it from lesson 9. Each item needs a <code>key</code>. React uses the key to know which item is which.' },
      {
        play: {
          kind: 'react',
          task: 'Now the page shows only one reading. Use <code>readings.map</code> to show all three.',
          files: { 'App.jsx': `const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

function Reading({ place, pm25 }) {
  return (
    <div className="card">
      <h2>{place}</h2>
      <p>{pm25} µg/m³</p>
    </div>
  )
}

function App() {
  return (
    <div>
      <h1>Air readings</h1>
      <Reading place="North Park" pm25={9} />
    </div>
  )
}

export default App` },
          solution: { 'App.jsx': `const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

function Reading({ place, pm25 }) {
  return (
    <div className="card">
      <h2>{place}</h2>
      <p>{pm25} µg/m³</p>
    </div>
  )
}

function App() {
  return (
    <div>
      <h1>Air readings</h1>
      {readings.map((reading) => (
        <Reading key={reading.id} place={reading.place} pm25={reading.pm25} />
      ))}
    </div>
  )
}

export default App` },
          check: ({ doc, src }) => {
            if (!/readings\s*\.map\(/.test(src['App.jsx'])) return 'Replace the <Reading /> line with {readings.map((reading) => ( ... ))}'
            if (doc.querySelectorAll('.card').length !== 3) return 'The page must have exactly three cards.'
            return /River School/.test(doc.body.textContent) || 'Give each Reading its own place={reading.place}.'
          },
        },
      },
      { p: 'In JSX, write <code>className</code> and not <code>class</code>. The word <code>class</code> already has a different use in JavaScript.' },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Keep <code>npm run dev</code> on. Change <code>client/src/App.jsx</code>.', file: 'client/src/App.jsx', code: `const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

function Reading({ place, pm25 }) {
  return (
    <div className="card">
      <h2>{place}</h2>
      <p>{pm25} µg/m³</p>
      <p>{pm25 > 15 ? 'High' : 'OK'}</p>
    </div>
  )
}

function App() {
  return (
    <div>
      <h1>Air readings</h1>
      {readings.map((reading) => (
        <Reading key={reading.id} place={reading.place} pm25={reading.pm25} />
      ))}
    </div>
  )
}

export default App` },
          { text: 'Find the line with <code>?</code> and <code>:</code>. It is a short <code>if</code>. Read it as “more than 15? Then High. If not, OK.”' },
        ],
      },
      {
        quiz: {
          q: 'You want 50 cards on the page. What is the best way?',
          options: ['Copy the card 50 times', 'Write one component and use map on a list', 'Make 50 components'],
          answer: 1,
          why: 'One component means one place to correct a mistake.',
        },
      },
    ],
    teach: 'Open a website she likes. Ask her to point at the parts that repeat. Each one is probably a component.',
  },
  {
    id: 'state',
    part: 3,
    title: 'State: values that change',
    goal: 'Make a React page react to the visitor.',
    blocks: [
      { p: '<b>State</b> is a value that a component remembers. When the state changes, React draws the component again. You do not need <code>querySelector</code> now.' },
      { code: `const [count, setCount] = useState(0)

<button onClick={() => setCount(count + 1)}>{count}</button>`, lang: 'js' },
      { p: '<code>count</code> is the value now. <code>setCount</code> changes it. The <code>0</code> is the first value.' },
      {
        play: {
          kind: 'react',
          task: 'Make the button work. The first click must show only the high readings. The second click must show all of them again.',
          files: { 'App.jsx': `import { useState } from 'react'

const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

function App() {
  const [onlyHigh, setOnlyHigh] = useState(false)

  const visible = onlyHigh
    ? readings.filter((reading) => reading.pm25 > 15)
    : readings

  return (
    <div>
      <h1>Air readings</h1>
      <button>
        {onlyHigh ? 'Show all' : 'Show only high'}
      </button>
      {visible.map((reading) => (
        <p className="card" key={reading.id}>
          {reading.place}: {reading.pm25}
        </p>
      ))}
    </div>
  )
}

export default App` },
          solution: { 'App.jsx': `import { useState } from 'react'

const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

function App() {
  const [onlyHigh, setOnlyHigh] = useState(false)

  const visible = onlyHigh
    ? readings.filter((reading) => reading.pm25 > 15)
    : readings

  return (
    <div>
      <h1>Air readings</h1>
      <button onClick={() => setOnlyHigh(!onlyHigh)}>
        {onlyHigh ? 'Show all' : 'Show only high'}
      </button>
      {visible.map((reading) => (
        <p className="card" key={reading.id}>
          {reading.place}: {reading.pm25}
        </p>
      ))}
    </div>
  )
}

export default App` },
          check: async ({ doc, wait }) => {
            const button = doc.querySelector('button')
            if (!button) return 'Keep the button.'
            const count = () => doc.querySelectorAll('.card').length
            if (count() !== 3) return 'The page must start with three readings.'
            button.click()
            await wait()
            const after = count()
            button.click()
            await wait()
            if (after !== 2) return 'Add onClick={() => setOnlyHigh(!onlyHigh)} to the button. The ! means “the opposite”.'
            return count() === 3 || 'The first click works. The second click must set the state back to false.'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Change <code>client/src/App.jsx</code>. Then click the button in your browser.', file: 'client/src/App.jsx', code: `import { useState } from 'react'

const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

function Reading({ place, pm25 }) {
  return (
    <div className="card">
      <h2>{place}</h2>
      <p>{pm25} µg/m³</p>
      <p>{pm25 > 15 ? 'High' : 'OK'}</p>
    </div>
  )
}

function App() {
  const [onlyHigh, setOnlyHigh] = useState(false)

  const visible = onlyHigh
    ? readings.filter((reading) => reading.pm25 > 15)
    : readings

  return (
    <div>
      <h1>Air readings</h1>
      <button onClick={() => setOnlyHigh(!onlyHigh)}>
        {onlyHigh ? 'Show all' : 'Show only high'}
      </button>
      {visible.map((reading) => (
        <Reading key={reading.id} place={reading.place} pm25={reading.pm25} />
      ))}
    </div>
  )
}

export default App` },
        ],
      },
      { p: 'The frontend works. But the readings are inside the code. Visitors cannot add one. For that, you need a backend.' },
      {
        quiz: {
          q: 'How do you change the state <code>count</code>?',
          options: ['<code>count = 5</code>', '<code>setCount(5)</code>', '<code>useState(5)</code>'],
          answer: 1,
          why: 'Only setCount tells React that something changed. Then React draws the page again.',
        },
      },
    ],
    teach: 'Compare this with the events lesson. There, she told the page what to change. Here, she changes a value and React changes the page.',
  },

  // ───────────────────────────── Backend
  {
    id: 'hello-server',
    part: 4,
    title: 'Hello World server',
    goal: 'Run your own server and visit it.',
    blocks: [
      { p: 'A server is a program that waits. When a request comes, it sends a response. <b>Express</b> is a small library that makes this easy in Node.' },
      { code: `app.get('/', (req, res) => {
  res.send('Hello, world!')
})`, lang: 'js' },
      { p: 'Read it as: when somebody <b>gets</b> the address <code>/</code>, send this text. An address plus its function is a <b>route</b>. <code>req</code> is the request. <code>res</code> is the response.' },
      {
        play: {
          kind: 'server',
          task: 'Add a second route. The address <code>/air</code> must send <code>Breathe!</code> Then send a request to <code>/air</code>.',
          note: 'This editor uses a small imitation of Express. The real one is in the next section.',
          request: { method: 'GET', path: '/' },
          files: { 'server.js': `import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('Hello, world!')
})

app.listen(3000)` },
          solution: { 'server.js': `import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('Hello, world!')
})

app.get('/air', (req, res) => {
  res.send('Breathe!')
})

app.listen(3000)` },
          check: async ({ request }) => {
            if ((await request('GET', '/')).status !== 200) return 'Keep the first route for /.'
            const air = await request('GET', '/air')
            if (air.status === 404) return 'The server has no route for /air. Copy the first app.get and change the address.'
            return /breathe/i.test(air.body) || 'The route /air must send Breathe!'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      { p: 'Let the frontend run. Open a <b>second terminal</b> for the server.' },
      {
        computer: [
          { text: 'Create the folder for the server.', cmd: 'mkdir ~/pollution-site/server\ncd ~/pollution-site/server' },
          { text: 'Create <code>package.json</code>, as you did for the frontend. Try to remember the two commands before you look.', cmd: 'npm init -y\nnpm pkg set type=module' },
          { text: 'Install Express.', cmd: 'npm install express' },
          { text: 'Make the file <code>server/server.js</code>.', file: 'server/server.js', code: `import express from 'express'

const app = express()

app.get('/', (req, res) => {
  res.send('Hello, world!')
})

app.listen(3000, (error) => {
  if (error) throw error
  console.log('Server: http://localhost:3000')
})` },
          { text: 'Start the server. The option <code>--watch</code> starts it again each time you save.', cmd: 'node --watch server.js', expect: 'Server: http://localhost:3000', serve: 'server' },
          { text: 'Open <a href="http://localhost:3000" target="_blank" rel="noopener">http://localhost:3000</a>. Your browser is talking to your server.' },
        ],
      },
      { trouble: [
        ['The error says <code>EADDRINUSE</code>', 'Another program uses port 3000. Look for an old terminal with your server. Press <kbd>Ctrl</kbd> + <kbd>C</kbd> there.'],
        ['The error says <code>Cannot use import statement outside a module</code>', 'Run <code>npm pkg set type=module</code> in the server folder.'],
      ] },
      {
        quiz: {
          q: 'You visit an address that has no route. What do you get?',
          options: ['The status 404, not found', 'The status 200, OK', 'The first route'],
          answer: 0,
          why: 'Each response has a status number. 200 means OK. 404 means that nothing is at that address.',
        },
      },
    ],
    teach: 'Stop the server with Ctrl + C and reload the page. Start it again. Now she knows what “the server is down” means.',
  },
  {
    id: 'api',
    part: 4,
    title: 'Connect the frontend and the backend',
    goal: 'Get data from your server and show it with React.',
    blocks: [
      { p: 'Your server can send data and not only text. An <b>API</b> is a set of addresses that send data for programs. The data format is <b>JSON</b>. It looks almost the same as JavaScript objects.' },
      {
        play: {
          kind: 'server',
          task: 'Add a route for <code>/api/readings</code>. It must send the list. Use <code>res.json(readings)</code>.',
          note: 'This editor uses a small imitation of Express.',
          request: { method: 'GET', path: '/api/readings' },
          files: { 'server.js': `import express from 'express'

const app = express()

const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

// Write your route here.

app.listen(3000)` },
          solution: { 'server.js': `import express from 'express'

const app = express()

const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

app.get('/api/readings', (req, res) => {
  res.json(readings)
})

app.listen(3000)` },
          check: async ({ request }) => {
            const response = await request('GET', '/api/readings')
            if (response.status === 404) return 'There is no route for /api/readings. Start with app.get(\'/api/readings\', (req, res) => { ... })'
            try { return JSON.parse(response.body).length === 3 || 'Send the full list with three readings.' } catch { return 'Use res.json(readings) to send the list as JSON.' }
          },
        },
      },
      { h: 'Ask for the data from React' },
      { p: '<code>fetch</code> sends a request from the browser. The answer needs time, so you write <code>await</code>. It means “wait for this”. <code>useEffect</code> with <code>[]</code> runs the code when the component appears.' },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Change <code>server/server.js</code>.', file: 'server/server.js', code: `import express from 'express'

const app = express()

const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

app.get('/api/readings', (req, res) => {
  res.json(readings)
})

app.listen(3000, (error) => {
  if (error) throw error
  console.log('Server: http://localhost:3000')
})` },
          { text: 'Open <a href="http://localhost:3000/api/readings" target="_blank" rel="noopener">http://localhost:3000/api/readings</a>. You see the data without any design. That is the API.' },
          { text: 'Tell Vite to send all <code>/api</code> requests to your server. Change <code>client/vite.config.js</code>.', file: 'client/vite.config.js', code: `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})` },
          { text: 'Change <code>client/src/App.jsx</code>. The list is not in the code now. It comes from the server.', file: 'client/src/App.jsx', code: `import { useEffect, useState } from 'react'

function Reading({ place, pm25 }) {
  return (
    <div className="card">
      <h2>{place}</h2>
      <p>{pm25} µg/m³</p>
      <p>{pm25 > 15 ? 'High' : 'OK'}</p>
    </div>
  )
}

function App() {
  const [readings, setReadings] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadReadings() {
      try {
        const response = await fetch('/api/readings')
        if (!response.ok) throw new Error('Bad response')
        setReadings(await response.json())
      } catch {
        setError('Cannot load the readings. Is the server on?')
      }
    }
    loadReadings()
  }, [])

  return (
    <div>
      <h1>Air readings</h1>
      {error && <p>{error}</p>}
      {readings.map((reading) => (
        <Reading key={reading.id} place={reading.place} pm25={reading.pm25} />
      ))}
    </div>
  )
}

export default App` },
          { text: 'Open <a href="http://localhost:5173" target="_blank" rel="noopener">http://localhost:5173</a>. Then change a number in <code>server.js</code>, save, and reload. The page shows the new number.' },
        ],
      },
      { p: 'You now have a full-stack website. “Full-stack” means frontend and backend together.' },
      { trouble: [['The page says “Cannot load the readings”', 'You need two terminals. One runs <code>npm run dev</code> in <code>client</code>. The other runs <code>node --watch server.js</code> in <code>server</code>.']] },
      {
        quiz: {
          q: 'What does <code>fetch(\'/api/readings\')</code> do?',
          options: ['It opens a new page', 'It sends a request and brings back a response', 'It saves the readings in a file'],
          answer: 1,
          why: 'It is the same as the request in lesson 1. Now your code sends it.',
        },
      },
    ],
    teach: 'Press F12 and open the Network tab. Reload. Find the request to /api/readings. This is the diagram from lesson 1, for real.',
  },
  {
    id: 'post',
    part: 4,
    title: 'Send data to the server',
    goal: 'Add a form that creates a new reading.',
    blocks: [
      { p: 'A request has a <b>method</b>. <code>GET</code> means “give me data”. <code>POST</code> means “here is new data”.' },
      { p: 'The line <code>app.use(express.json())</code> lets the server read JSON. After that, the data is in <code>req.body</code>.' },
      { p: '<b>Never trust data from the browser.</b> Anybody can send anything to your server. Always check it.' },
      {
        play: {
          kind: 'server',
          task: 'Finish the POST route. Add the new reading to the list with <code>push</code>. Then send it back with <code>res.status(201).json(reading)</code>. The number 201 means “created”.',
          note: 'This editor uses a small imitation of Express.',
          request: { method: 'POST', path: '/api/readings', body: '{ "place": "Bus Station", "pm25": 31 }' },
          files: { 'server.js': `import express from 'express'

const app = express()
app.use(express.json())

const readings = [{ id: 1, place: 'North Park', pm25: 9 }]

app.get('/api/readings', (req, res) => {
  res.json(readings)
})

app.post('/api/readings', (req, res) => {
  const { place, pm25 } = req.body

  if (!place || typeof pm25 !== 'number') {
    res.status(400).json({ error: 'Send a place and a number.' })
    return
  }

  const reading = { id: readings.length + 1, place, pm25 }
  // Add the reading to the list. Then send it back.
})

app.listen(3000)` },
          solution: { 'server.js': `import express from 'express'

const app = express()
app.use(express.json())

const readings = [{ id: 1, place: 'North Park', pm25: 9 }]

app.get('/api/readings', (req, res) => {
  res.json(readings)
})

app.post('/api/readings', (req, res) => {
  const { place, pm25 } = req.body

  if (!place || typeof pm25 !== 'number') {
    res.status(400).json({ error: 'Send a place and a number.' })
    return
  }

  const reading = { id: readings.length + 1, place, pm25 }
  readings.push(reading)
  res.status(201).json(reading)
})

app.listen(3000)` },
          check: async ({ request }) => {
            const created = await request('POST', '/api/readings', { place: 'Test Road', pm25: 20 })
            if (created.status === 0) return 'The POST route does not send a response. Add res.status(201).json(reading).'
            if (created.status !== 201) return 'A correct POST must answer with the status 201.'
            const list = JSON.parse((await request('GET', '/api/readings')).body)
            if (!list.some((r) => r.place === 'Test Road')) return 'The answer is correct, but the list did not change. Add readings.push(reading).'
            return (await request('POST', '/api/readings', { pm25: 'x' })).status === 400 || 'Keep the check that answers 400 for bad data.'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Change <code>server/server.js</code>.', file: 'server/server.js', code: `import express from 'express'

const app = express()
app.use(express.json())

const readings = [
  { id: 1, place: 'North Park', pm25: 9 },
  { id: 2, place: 'Main Street', pm25: 28 },
  { id: 3, place: 'River School', pm25: 17 },
]

app.get('/api/readings', (req, res) => {
  res.json(readings)
})

app.post('/api/readings', (req, res) => {
  const { place, pm25 } = req.body

  if (typeof place !== 'string' || place.trim() === '' || typeof pm25 !== 'number' || pm25 < 0) {
    res.status(400).json({ error: 'Send a place and a number.' })
    return
  }

  const reading = { id: readings.length + 1, place, pm25 }
  readings.push(reading)
  res.status(201).json(reading)
})

app.listen(3000, (error) => {
  if (error) throw error
  console.log('Server: http://localhost:3000')
})` },
          { text: 'Change <code>client/src/App.jsx</code>. The new parts are the function <code>addReading</code> and the form.', file: 'client/src/App.jsx', code: `import { useEffect, useState } from 'react'

function Reading({ place, pm25 }) {
  return (
    <div className="card">
      <h2>{place}</h2>
      <p>{pm25} µg/m³</p>
      <p>{pm25 > 15 ? 'High' : 'OK'}</p>
    </div>
  )
}

function App() {
  const [readings, setReadings] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadReadings() {
      try {
        const response = await fetch('/api/readings')
        if (!response.ok) throw new Error('Bad response')
        setReadings(await response.json())
      } catch {
        setError('Cannot load the readings. Is the server on?')
      }
    }
    loadReadings()
  }, [])

  async function addReading(event) {
    event.preventDefault() // Do not reload the page.
    const form = event.currentTarget
    const data = new FormData(form)

    try {
      const response = await fetch('/api/readings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          place: data.get('place'),
          pm25: Number(data.get('pm25')),
        }),
      })
      if (!response.ok) throw new Error('Bad response')

      const newReading = await response.json()
      setReadings([...readings, newReading])
      setError('')
      form.reset()
    } catch {
      setError('Cannot save the reading. Check the form and the server.')
    }
  }

  return (
    <div>
      <h1>Air readings</h1>

      <form className="card" onSubmit={addReading}>
        <label>Place: <input name="place" required /></label>{' '}
        <label>PM2.5: <input name="pm25" type="number" min="0" step="any" required /></label>{' '}
        <button>Add</button>
      </form>

      {error && <p>{error}</p>}
      {readings.map((reading) => (
        <Reading key={reading.id} place={reading.place} pm25={reading.pm25} />
      ))}
    </div>
  )
}

export default App` },
          { text: 'Add a reading with the form. Then save <code>server.js</code> again so that the server restarts. Reload the page. Your reading is gone!' },
        ],
      },
      { p: 'The part <code>[...readings, newReading]</code> makes a new list: all the old items, then the new one.' },
      { p: 'The list was only in the memory of the program. A restart clears the memory. That is why websites need a database.' },
      {
        quiz: {
          q: 'The form already says <code>required</code>. Why must the server also check the data?',
          options: ['The server is faster', 'Somebody can send a request without your form', 'React removes the data'],
          answer: 1,
          why: 'The checks in the form help honest visitors. The checks in the server protect your data.',
        },
      },
    ],
    teach: 'Let her discover the lost data. Do not tell her before. It makes the next lesson necessary.',
  },
  {
    id: 'database',
    part: 4,
    title: 'Hello World database',
    goal: 'Save the readings so that they never disappear.',
    blocks: [
      { p: 'A <b>database</b> keeps data on the disk. The data is in <b>tables</b>, with rows and columns. You talk to it with a language named <b>SQL</b>.' },
      {
        table: {
          head: ['SQL', 'Meaning'],
          rows: [
            ['<code>SELECT * FROM readings</code>', 'Give me all the rows'],
            ['<code>SELECT * FROM readings WHERE pm25 > 15</code>', 'Give me only some rows'],
            ['<code>INSERT INTO readings (place, pm25) VALUES (\'Bus Station\', 31)</code>', 'Add a row'],
            ['<code>ORDER BY pm25 DESC</code>', 'Put it at the end of a SELECT. The largest number comes first'],
          ],
        },
      },
      {
        play: {
          kind: 'sql',
          task: 'This is a real SQLite database in your browser. Write a line that inserts <code>Bus Station</code> with <code>31</code>. Then select only the high readings (more than 15).',
          setup: `CREATE TABLE readings (id INTEGER PRIMARY KEY, place TEXT NOT NULL, pm25 REAL NOT NULL);
INSERT INTO readings (place, pm25) VALUES ('North Park', 9), ('Main Street', 28), ('River School', 17);`,
          files: { 'query.sql': `-- Each command ends with a semicolon.
SELECT * FROM readings;` },
          solution: { 'query.sql': `-- Each command ends with a semicolon.
INSERT INTO readings (place, pm25) VALUES ('Bus Station', 31);

SELECT * FROM readings WHERE pm25 > 15;` },
          check: ({ rows, results }) => {
            if (!rows('SELECT * FROM readings WHERE place = \'Bus Station\' AND pm25 = 31').length) return 'Insert the new row first. Use INSERT INTO readings (place, pm25) VALUES (...);'
            const last = results[results.length - 1]
            if (!last) return 'End with a SELECT to see the result.'
            const column = last.columns.indexOf('pm25')
            if (column < 0) return 'Select all the columns: SELECT * FROM readings'
            return (last.values.length === 3 && last.values.every((row) => row[column] > 15)) || 'Add WHERE pm25 > 15 to your last SELECT. The INSERT must be above it.'
          },
        },
      },
      { h: 'Now do it on the real computer' },
      { p: 'Node has SQLite inside it, so you install nothing. The database is one file: <code>readings.db</code>.' },
      {
        computer: [
          { text: 'Change <code>server/server.js</code>. Look at what changed: the list became a table.', file: 'server/server.js', code: `import express from 'express'
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync('readings.db')
db.exec(\`
  CREATE TABLE IF NOT EXISTS readings (
    id INTEGER PRIMARY KEY,
    place TEXT NOT NULL,
    pm25 REAL NOT NULL
  )
\`)

const app = express()
app.use(express.json())

app.get('/api/readings', (req, res) => {
  const readings = db.prepare('SELECT * FROM readings').all()
  res.json(readings)
})

app.post('/api/readings', (req, res) => {
  const { place, pm25 } = req.body

  if (typeof place !== 'string' || place.trim() === '' || typeof pm25 !== 'number' || pm25 < 0) {
    res.status(400).json({ error: 'Send a place and a number.' })
    return
  }

  const result = db
    .prepare('INSERT INTO readings (place, pm25) VALUES (?, ?)')
    .run(place, pm25)

  res.status(201).json({ id: result.lastInsertRowid, place, pm25 })
})

app.listen(3000, (error) => {
  if (error) throw error
  console.log('Server: http://localhost:3000')
})` },
          { text: 'Look at the server terminal. Some versions of Node show an <code>ExperimentalWarning</code> about SQLite. It is not an error. You can ignore it.' },
          { text: 'Reload your website. The list is empty, because the table is new. Add three readings with the form.' },
          { text: 'Stop the server with <kbd>Ctrl</kbd> + <kbd>C</kbd>. Start it again. Reload the page. Your readings are still there.', cmd: 'node --watch server.js' },
        ],
      },
      { p: 'The question marks in <code>VALUES (?, ?)</code> are important. They keep the data of the visitor separate from the SQL command. If you put the text directly into the SQL, a visitor can attack your database. This attack is named <b>SQL injection</b>.' },
      {
        quiz: {
          q: 'Which SQL command reads data?',
          options: ['<code>INSERT</code>', '<code>SELECT</code>', '<code>CREATE TABLE</code>'],
          answer: 1,
          why: 'SELECT reads. INSERT adds a row. CREATE TABLE makes a new table.',
        },
      },
    ],
    teach: 'Ask her to draw the full path on paper: form, fetch, route, SQL, table, and back. This is the whole course in one picture.',
  },

  // ───────────────────────────── Next level
  {
    id: 'typescript',
    part: 5,
    title: 'Hello World TypeScript',
    goal: 'Know what TypeScript adds to JavaScript.',
    blocks: [
      { p: '<b>TypeScript</b> is JavaScript plus types. A type says what kind of value a name can have. Your editor then finds mistakes before you run the code.' },
      { code: `type Reading = {
  place: string
  pm25: number
}

function getLevel(reading: Reading): string {
  return reading.pm25 > 15 ? 'High' : 'OK'
}`, lang: 'js' },
      { p: 'The part <code>: string</code> after the parentheses is the type of the answer. All the rest you already know.' },
      { p: 'Look at this JavaScript. The number is text by mistake. JavaScript does not complain. It gives a wrong total.' },
      {
        play: {
          kind: 'js',
          task: 'Run it. The total must be 37, but it is not. Correct the value that has the wrong type.',
          files: { 'total.js': `const morning = 9
const evening = '28'

console.log(morning + evening)` },
          solution: { 'total.js': `const morning = 9
const evening = 28

console.log(morning + evening)` },
          check: ({ logs }) => logs.includes('37') || 'JavaScript joined a number and a text. Remove the quotes around 28.',
        },
      },
      { p: 'TypeScript shows this kind of mistake with a red line in your editor.' },
      { h: 'Now do it on the real computer' },
      {
        computer: [
          { text: 'Open a third terminal. Go to the server folder. Install TypeScript and <code>tsx</code>. The tool <code>tsx</code> runs TypeScript files.', cmd: 'cd ~/pollution-site/server\nnpm install --save-dev typescript tsx' },
          { text: 'Make the file <code>server/hello.ts</code>. The ending is <code>.ts</code> and not <code>.js</code>.', file: 'server/hello.ts', code: `type Reading = {
  place: string
  pm25: number
}

function getLevel(reading: Reading): string {
  return reading.pm25 > 15 ? 'High' : 'OK'
}

console.log(getLevel({ place: 'Main Street', pm25: 28 }))` },
          { text: 'Run it. <code>tsx</code> removes the types and gives the rest to Node. It does not check the types.', cmd: 'npx tsx hello.ts', expect: 'High' },
          { text: 'In the last line, change <code>28</code> to <code>\'a lot\'</code>. VS Code puts a red line below <code>pm25</code>. Move the mouse on it and read the message.' },
          { text: 'You can also check from the terminal.', cmd: 'npx tsc --noEmit hello.ts', expect: "Type 'string' is not assignable to type 'number'." },
          { text: 'Change the value back to <code>28</code>.' },
        ],
      },
      { p: 'For a future project, the command <code>npm create vite@latest</code> can do the setup for you, with TypeScript. You did the setup yourself, so you know what it makes.' },
      {
        quiz: {
          q: 'When does TypeScript help you most?',
          options: ['It makes the website faster', 'It finds mistakes while you write code', 'It replaces CSS'],
          answer: 1,
          why: 'The browser still runs JavaScript. The types help the person who writes the code.',
        },
      },
    ],
    teach: 'Do not go deep here. The goal is only that TypeScript does not look strange when she sees it in other projects.',
  },
  {
    id: 'next',
    part: 5,
    title: 'Save your work, and what comes next',
    goal: 'Save your project with Git. Know the next steps.',
    blocks: [
      { p: '<b>Git</b> saves versions of your project. Each saved version is a <b>commit</b>. If you break something, you can go back.' },
      {
        computer: [
          { text: 'Go to the main folder of your website.', cmd: 'cd ~/pollution-site' },
          { text: 'Make a file named <code>.gitignore</code>. Git ignores the names in this file.', file: '.gitignore', code: `node_modules/
*.db` },
          { text: 'Start Git, choose all the files, and save the first version.', cmd: 'git init\ngit add .\ngit commit -m "My first full-stack website"' },
          { text: 'See your history.', cmd: 'git log --oneline', expect: 'My first full-stack website' },
        ],
      },
      { trouble: [['Git says <code>Please tell me who you are</code>', 'Git needs a name and an email for the commits. Run the two <code>git config</code> commands that it shows.']] },
      { h: 'Your project now' },
      { code: `pollution-site/
├── index.html, style.css, script.js   first page, without React
├── client/                            frontend: React and Vite
│   └── src/App.jsx
└── server/                            backend: Express and SQLite
    ├── server.js
    └── readings.db`, lang: 'text' },
      { h: 'The real test' },
      { p: 'Make a second folder. Build a small version again for a different topic: water, plastic, or noise. Do not copy. Look at the lessons only when you are blocked. This is when you really learn.' },
      { h: 'What comes next' },
      {
        table: {
          head: ['Step', 'What it gives you'],
          rows: [
            ['A delete button', 'Practice with <code>app.delete</code> and SQL <code>DELETE</code>. Start here'],
            ['<a href="https://github.com" target="_blank" rel="noopener">GitHub</a>', 'A copy of your code on the internet'],
            ['Deployment', 'Your website on the internet, for everybody'],
            ['<a href="https://nextjs.org/learn" target="_blank" rel="noopener">Next.js</a>', 'A popular framework that puts React and the server in one project'],
            ['PostgreSQL', 'A database for large websites. The SQL is almost the same'],
          ],
        },
      },
      {
        quiz: {
          q: 'Why is <code>node_modules</code> in <code>.gitignore</code>?',
          options: ['It is secret', 'It is very large, and npm install can create it again', 'Git cannot read JavaScript'],
          answer: 1,
          why: 'The file package.json has the list of packages. Anybody can run npm install to get them.',
        },
      },
    ],
    teach: 'Look at the first hello.js together. Then look at the finished site. Tell her how far she went.',
  },
]
