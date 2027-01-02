import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createSessionSecret, hashPassword } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'platform.json');

const now = () => new Date().toISOString();
const uid = (prefix) => `${prefix}_${crypto.randomBytes(5).toString('hex')}`;

function createSeedData() {
  const ts = now();
  const initialPassword = process.env.ADMIN_PASSWORD || 'CodeRoom@2026';

  const technologies = [
    {
      id: 'javascript',
      slug: 'javascript',
      name: 'JavaScript',
      shortName: 'JS',
      category: 'Frontend & Core',
      description: 'Master variables, arrays, closures, ES6+ syntax, DOM logic, and problem solving with daily practice and your live JAVASCRIPT folder.',
      color: '#b8f45b',
      lightColor: '#4d7c0f',
      linkedFolder: 'JAVASCRIPT',
      order: 1,
      createdAt: ts,
    },
    {
      id: 'react',
      slug: 'react',
      name: 'React JS',
      shortName: 'RX',
      category: 'Frontend Framework',
      description: 'Build modern UI components, manage state & hooks, handle routing and forms alongside every project inside your REACT folder.',
      color: '#c7a2ff',
      lightColor: '#6d28d9',
      linkedFolder: 'REACT',
      order: 2,
      createdAt: ts,
    },
    {
      id: 'html5',
      slug: 'html5',
      name: 'HTML5',
      shortName: 'H5',
      category: 'Web Foundations',
      description: 'Structure clean, semantic, accessible web documents with forms, tables, media, and modern HTML5 landmarks.',
      color: '#fb923c',
      lightColor: '#c2410c',
      linkedFolder: null,
      order: 3,
      createdAt: ts,
    },
    {
      id: 'css3',
      slug: 'css3',
      name: 'CSS3',
      shortName: 'C3',
      category: 'Styling & Motion',
      description: 'Design responsive interfaces with Flexbox, CSS Grid, custom properties, gradients, and silky keyframe animations.',
      color: '#38bdf8',
      lightColor: '#0369a1',
      linkedFolder: null,
      order: 4,
      createdAt: ts,
    },
    {
      id: 'tailwind',
      slug: 'tailwind',
      name: 'Tailwind CSS',
      shortName: 'TW',
      category: 'Utility Styling',
      description: 'Craft sharp, responsive developer dashboards, cards, navbars, and layouts rapidly using utility-first styling patterns.',
      color: '#2dd4bf',
      lightColor: '#0f766e',
      linkedFolder: null,
      order: 5,
      createdAt: ts,
    },
    {
      id: 'nodejs',
      slug: 'nodejs',
      name: 'Node.js',
      shortName: 'ND',
      category: 'Backend Runtime',
      description: 'Practice server-side JavaScript logic, async/await flows, data pipelines, validation, and REST API patterns.',
      color: '#4ade80',
      lightColor: '#15803d',
      linkedFolder: null,
      order: 6,
      createdAt: ts,
    },
  ];

  const days = [
    { id: 'day_js_1', techId: 'javascript', dayNumber: 1, title: 'Variables, Types & Console', description: 'Declaring variables with let, const, var and inspecting values.', published: true },
    { id: 'day_js_2', techId: 'javascript', dayNumber: 2, title: 'Arrays & Iteration', description: 'Filtering, mapping, reducing, and reversing arrays cleanly.', published: true },
    { id: 'day_js_3', techId: 'javascript', dayNumber: 3, title: 'Functions & Closures', description: 'Scope chains, higher-order functions, and stateful closures.', published: true },
    { id: 'day_react_1', techId: 'react', dayNumber: 1, title: 'Components & JSX', description: 'Creating clean functional components and rendering JSX.', published: true },
    { id: 'day_react_2', techId: 'react', dayNumber: 2, title: 'Props & State (useState)', description: 'Passing props and making interactive UI with React hooks.', published: true },
    { id: 'day_react_3', techId: 'react', dayNumber: 3, title: 'Lists & Dynamic Filtering', description: 'Rendering arrays with keys and filtering live items.', published: true },
    { id: 'day_html_1', techId: 'html5', dayNumber: 1, title: 'Semantic Landing Page', description: 'Building accessible headers, navbars, sections, and cards.', published: true },
    { id: 'day_html_2', techId: 'html5', dayNumber: 2, title: 'Forms & Validation', description: 'Interactive HTML5 inputs, labels, and accessible feedback.', published: true },
    { id: 'day_css_1', techId: 'css3', dayNumber: 1, title: 'Flexbox Card Deck', description: 'Aligning modern developer cards cleanly with Flexbox.', published: true },
    { id: 'day_css_2', techId: 'css3', dayNumber: 2, title: 'Grid & Animations', description: 'CSS Grid dashboards with hover transitions and keyframes.', published: true },
    { id: 'day_tw_1', techId: 'tailwind', dayNumber: 1, title: 'Utility Hero & Badge Card', description: 'Composing sharp UI components with utility classes.', published: true },
    { id: 'day_node_1', techId: 'nodejs', dayNumber: 1, title: 'API Data & Async Patterns', description: 'Transforming records and simulating async REST handlers.', published: true },
  ];

  const tasks = [
    {
      id: 'js-d1-t1',
      techId: 'javascript',
      dayNumber: 1,
      order: 1,
      title: 'Student Profile Console Formatter',
      description: 'Declare student details using var, let, and const, then log formatted profile output to the console.',
      question: 'Create variables for studentName ("Arun"), score (88), and course ("JavaScript"). Compute a pass status ("Pass" if score >= 50 else "Needs Review") and log three clean lines matching the expected output.',
      requirements: [
        'Use const for course and studentName.',
        'Use let for score and status.',
        'Log Student, Course, and Status lines exactly as shown.',
      ],
      difficulty: 'Easy',
      language: 'javascript',
      starterCode: `const studentName = "Arun";\nlet score = 88;\nconst course = "JavaScript";\n\n// TODO: Determine pass status and log the 3 lines\nconsole.log("Student:", studentName);\n`,
      expectedOutput: `Student: Arun\nCourse: JavaScript\nStatus: Pass (88)`,
      solution: `const studentName = "Arun";\nlet score = 88;\nconst course = "JavaScript";\nlet status = score >= 50 ? "Pass" : "Needs Review";\n\nconsole.log("Student:", studentName);\nconsole.log("Course:", course);\nconsole.log("Status:", \`\${status} (\${score})\`);`,
      hints: [
        'Use a ternary operator: score >= 50 ? "Pass" : "Needs Review".',
        'Template literals let you combine status and score cleanly: `${status} (${score})`.',
      ],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'js-d1-t2',
      techId: 'javascript',
      dayNumber: 1,
      order: 2,
      title: 'Swap Two Variables Without Temp',
      description: 'Use ES6 array destructuring to swap two values cleanly in a single statement.',
      question: 'Given a = 10 and b = 25, swap their values without creating a third variable and log the result before and after.',
      requirements: [
        'Do not declare a temp variable.',
        'Log "Before: 10 25" and "After: 25 10".',
      ],
      difficulty: 'Easy',
      language: 'javascript',
      starterCode: `let a = 10;\nlet b = 25;\nconsole.log("Before:", a, b);\n\n// Swap using destructuring\n\nconsole.log("After:", a, b);`,
      expectedOutput: `Before: 10 25\nAfter: 25 10`,
      solution: `let a = 10;\nlet b = 25;\nconsole.log("Before:", a, b);\n\n[a, b] = [b, a];\n\nconsole.log("After:", a, b);`,
      hints: ['Array destructuring supports simultaneous assignment: [a, b] = [b, a].'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'js-d2-t1',
      techId: 'javascript',
      dayNumber: 2,
      order: 1,
      title: 'Filter Odd Numbers & Sum',
      description: 'Extract all odd values from an integer array and calculate their sum.',
      question: 'Given arr = [10, 15, 20, 25, 30, 35], build an array of odd numbers, then print both the odd array (comma-separated) and the total sum.',
      requirements: [
        'Filter using num % 2 !== 0.',
        'Print "Odd: 15, 25, 35" and "Sum: 75".',
      ],
      difficulty: 'Easy',
      language: 'javascript',
      starterCode: `const arr = [10, 15, 20, 25, 30, 35];\n\n// Filter odd numbers and compute sum\n`,
      expectedOutput: `Odd: 15, 25, 35\nSum: 75`,
      solution: `const arr = [10, 15, 20, 25, 30, 35];\nconst odd = arr.filter((n) => n % 2 !== 0);\nconst sum = odd.reduce((acc, n) => acc + n, 0);\n\nconsole.log("Odd:", odd.join(", "));\nconsole.log("Sum:", sum);`,
      hints: [
        'Use arr.filter((n) => n % 2 !== 0).',
        'Use .reduce((acc, n) => acc + n, 0) to total the array.',
      ],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'js-d2-t2',
      techId: 'javascript',
      dayNumber: 2,
      order: 2,
      title: 'Find Second Smallest Unique Number',
      description: 'A classic interview & institute Day 4 array challenge without sorting mutably.',
      question: 'Given [8, 3, 1, 1, 2, 5], find the second smallest distinct number in a single pass and print it.',
      requirements: [
        'Handle duplicate smallest values (1 appears twice).',
        'Do not rely on array.sort().',
      ],
      difficulty: 'Medium',
      language: 'javascript',
      starterCode: `const arr = [8, 3, 1, 1, 2, 5];\nlet smallest = Infinity;\nlet secondSmallest = Infinity;\n\n// Write your loop here\n\nconsole.log(secondSmallest);`,
      expectedOutput: `2`,
      solution: `const arr = [8, 3, 1, 1, 2, 5];\nlet smallest = Infinity;\nlet secondSmallest = Infinity;\n\nfor (let i = 0; i < arr.length; i++) {\n  if (arr[i] < smallest) {\n    secondSmallest = smallest;\n    smallest = arr[i];\n  } else if (arr[i] > smallest && arr[i] < secondSmallest) {\n    secondSmallest = arr[i];\n  }\n}\n\nconsole.log(secondSmallest);`,
      hints: [
        'Whenever you find a new smallest value, shift the previous smallest into secondSmallest.',
        'Check arr[i] > smallest so duplicates do not overwrite secondSmallest.',
      ],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'js-d3-t1',
      techId: 'javascript',
      dayNumber: 3,
      order: 1,
      title: 'Closure Counter Factory',
      description: 'Practice lexical scoping by building an independent counter generator using closures.',
      question: 'Write createCounter(start) returning an object with increment(), decrement(), and getCount(). Initialize at 10, increment twice, decrement once, and print the count after each action.',
      requirements: [
        'Keep the count variable private inside createCounter.',
        'Print 11, 12, 11 on separate lines.',
      ],
      difficulty: 'Medium',
      language: 'javascript',
      starterCode: `function createCounter(start = 0) {\n  let count = start;\n  // Return increment, decrement, getCount\n}\n\nconst counter = createCounter(10);\n// Call increment, increment, decrement and log\n`,
      expectedOutput: `11\n12\n11`,
      solution: `function createCounter(start = 0) {\n  let count = start;\n  return {\n    increment() {\n      count += 1;\n      return count;\n    },\n    decrement() {\n      count -= 1;\n      return count;\n    },\n    getCount() {\n      return count;\n    },\n  };\n}\n\nconst counter = createCounter(10);\nconsole.log(counter.increment());\nconsole.log(counter.increment());\nconsole.log(counter.decrement());`,
      hints: ['Each returned method closes over the local let count variable.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'react-d1-t1',
      techId: 'react',
      dayNumber: 1,
      order: 1,
      title: 'Welcome Developer Card',
      description: 'Create your first styled React functional component with clean JSX layout.',
      question: 'Build an App component that renders a sleek dark greeting card showing the student name "Arun", batch "MERN Stack", and an active "Ready to Code" badge.',
      requirements: [
        'Export a default App component.',
        'Display name, batch, and status badge cleanly.',
      ],
      difficulty: 'Easy',
      language: 'react',
      starterCode: `export default function App() {\n  const student = { name: "Arun", batch: "MERN Stack", streak: 7 };\n  return (\n    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif", background: "#0e1015", minHeight: "100vh", color: "#f4f5f7" }}>\n      <div style={{ maxWidth: 420, margin: "0 auto", padding: 24, borderRadius: 16, border: "1px solid #2b2d36", background: "#161820" }}>\n        <h2 style={{ margin: "0 0 8px" }}>Hello, {student.name}</h2>\n        <p style={{ margin: 0, color: "#9ba0ad" }}>{student.batch} Developer</p>\n      </div>\n    </div>\n  );\n}`,
      expectedOutput: `A rendered card displaying "Hello, Arun", "MERN Stack Developer", and a green "Ready to Code" badge.`,
      solution: `export default function App() {\n  const student = { name: "Arun", batch: "MERN Stack", streak: 7 };\n  return (\n    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif", background: "#0e1015", minHeight: "100vh", color: "#f4f5f7" }}>\n      <div style={{ maxWidth: 420, margin: "0 auto", padding: 24, borderRadius: 16, border: "1px solid #2b2d36", background: "linear-gradient(145deg,#181b24,#11131a)", boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>\n        <span style={{ display: "inline-block", padding: "4px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(184,244,91,0.16)", color: "#b8f45b", marginBottom: 14 }}>● READY TO CODE</span>\n        <h2 style={{ margin: "0 0 6px", fontSize: 24 }}>Hello, {student.name}</h2>\n        <p style={{ margin: "0 0 18px", color: "#9ba0ad", fontSize: 14 }}>{student.batch} Developer</p>\n        <div style={{ paddingTop: 14, borderTop: "1px solid #252834", display: "flex", justifyContent: "space-between", fontSize: 13 }}>\n          <span style={{ color: "#9ba0ad" }}>Daily Streak</span>\n          <strong style={{ color: "#b8f45b" }}>{student.streak} days 🔥</strong>\n        </div>\n      </div>\n    </div>\n  );\n}`,
      hints: ['Use JSX curly braces {} to interpolate student.name, student.batch, and student.streak.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'react-d2-t1',
      techId: 'react',
      dayNumber: 2,
      order: 1,
      title: 'Interactive Step Counter (useState)',
      description: 'Manage numeric state and custom step sizes with React useState.',
      question: 'Create an interactive counter with Increment, Decrement, Reset buttons and a live step selector (+1, +5, +10). Prevent negative counts.',
      requirements: [
        'Use React.useState for count and step.',
        'Keep count >= 0 when decrementing.',
        'Display a visual progress bar toward a goal of 50.',
      ],
      difficulty: 'Easy',
      language: 'react',
      starterCode: `import { useState } from "react";\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n  return (\n    <div style={{ padding: 28, fontFamily: "system-ui, sans-serif", background: "#0e1015", minHeight: "100vh", color: "#fff" }}>\n      <h1 style={{ fontSize: 42, margin: "0 0 16px" }}>{count}</h1>\n      <button onClick={() => setCount((c) => c + 1)}>+1</button>\n    </div>\n  );\n}`,
      expectedOutput: `An interactive counter card with step selector (+1/+5/+10), Increment, Decrement (min 0), Reset, and progress bar toward 50.`,
      solution: `import { useState } from "react";\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n  const [step, setStep] = useState(1);\n  const pct = Math.min(100, Math.round((count / 50) * 100));\n  const btn = { padding: "10px 16px", borderRadius: 10, border: "1px solid #2e3240", background: "#1b1e29", color: "#fff", cursor: "pointer", fontWeight: 600 };\n\n  return (\n    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif", background: "#0e1015", minHeight: "100vh", color: "#f4f5f7", display: "grid", placeItems: "center" }}>\n      <div style={{ width: "100%", maxWidth: 400, padding: 24, borderRadius: 18, border: "1px solid #2b2e3b", background: "#151822" }}>\n        <div style={{ fontSize: 11, letterSpacing: 1.5, color: "#8f96a8", fontWeight: 700 }}>INTERACTIVE COUNTER</div>\n        <div style={{ fontSize: 54, fontWeight: 800, margin: "8px 0", color: "#b8f45b" }}>{count}</div>\n        <div style={{ height: 8, borderRadius: 99, background: "#232736", overflow: "hidden", marginBottom: 18 }}>\n          <div style={{ height: "100%", width: pct + "%", background: "linear-gradient(90deg,#b8f45b,#c7a2ff)", transition: "width .25s" }} />\n        </div>\n        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>\n          {[1, 5, 10].map((s) => (\n            <button key={s} onClick={() => setStep(s)} style={{ ...btn, flex: 1, background: step === s ? "#b8f45b" : "#1b1e29", color: step === s ? "#111" : "#ccc" }}>+{s}</button>\n          ))}\n        </div>\n        <div style={{ display: "flex", gap: 8 }}>\n          <button onClick={() => setCount((c) => Math.max(0, c - step))} style={{ ...btn, flex: 1 }}>− {step}</button>\n          <button onClick={() => setCount((c) => c + step)} style={{ ...btn, flex: 1, background: "#c7a2ff", color: "#111", border: 0 }}>+ {step}</button>\n          <button onClick={() => setCount(0)} style={btn}>Reset</button>\n        </div>\n      </div>\n    </div>\n  );\n}`,
      hints: ['Use functional state updates: setCount(c => Math.max(0, c - step)).'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'react-d3-t1',
      techId: 'react',
      dayNumber: 3,
      order: 1,
      title: 'Live Searchable Student Directory',
      description: 'Filter an array of objects dynamically with controlled inputs and keys.',
      question: 'Render a searchable list of 4 students with name, track, and score. Typing in the search input must filter by name or track live.',
      requirements: [
        'Use .filter() and .map() with unique keys.',
        'Show a helpful message when no student matches.',
      ],
      difficulty: 'Medium',
      language: 'react',
      starterCode: `import { useState } from "react";\n\nconst STUDENTS = [\n  { id: 1, name: "Arun Kumar", track: "JavaScript", score: 92 },\n  { id: 2, name: "Priya Nair", track: "React JS", score: 96 },\n  { id: 3, name: "Karthik R", track: "Node.js", score: 85 },\n  { id: 4, name: "Divya S", track: "Tailwind CSS", score: 90 },\n];\n\nexport default function App() {\n  const [query, setQuery] = useState("");\n  return <div style={{ padding: 20, fontFamily: "system-ui" }}>Filter {STUDENTS.length} students: {query}</div>;\n}`,
      expectedOutput: `A dark card listing matching students with a live search box and an empty-state message when nothing matches.`,
      solution: `import { useState } from "react";\n\nconst STUDENTS = [\n  { id: 1, name: "Arun Kumar", track: "JavaScript", score: 92 },\n  { id: 2, name: "Priya Nair", track: "React JS", score: 96 },\n  { id: 3, name: "Karthik R", track: "Node.js", score: 85 },\n  { id: 4, name: "Divya S", track: "Tailwind CSS", score: 90 },\n];\n\nexport default function App() {\n  const [query, setQuery] = useState("");\n  const filtered = STUDENTS.filter((s) =>\n    (s.name + " " + s.track).toLowerCase().includes(query.toLowerCase())\n  );\n  return (\n    <div style={{ padding: 20, fontFamily: "system-ui, sans-serif", background: "#0e1015", minHeight: "100vh", color: "#f4f5f7" }}>\n      <div style={{ maxWidth: 460, margin: "0 auto" }}>\n        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or track..." style={{ width: "100%", boxSizing: "border-box", padding: "11px 14px", borderRadius: 10, border: "1px solid #2c3040", background: "#161923", color: "#fff", marginBottom: 14, outline: "none" }} />\n        {filtered.length === 0 ? (\n          <div style={{ padding: 24, textAlign: "center", borderRadius: 12, border: "1px dashed #2e3242", color: "#8e94a8" }}>No students match "{query}"</div>\n        ) : filtered.map((s) => (\n          <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 16px", borderRadius: 12, border: "1px solid #272a36", background: "#151822", marginBottom: 10 }}>\n            <div><div style={{ fontWeight: 700 }}>{s.name}</div><div style={{ fontSize: 12, color: "#9ba0ad" }}>{s.track}</div></div>\n            <span style={{ padding: "4px 10px", borderRadius: 99, background: "rgba(184,244,91,0.14)", color: "#b8f45b", fontSize: 12, fontWeight: 700 }}>{s.score}%</span>\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}`,
      hints: ['Normalize both query and student fields with .toLowerCase() before .includes().'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'html-d1-t1',
      techId: 'html5',
      dayNumber: 1,
      order: 1,
      title: 'Semantic Institute Course Card',
      description: 'Structure a clean HTML5 landing card using semantic article, header, section, and footer tags.',
      question: 'Build a semantic course card highlighting "Full-Stack MERN Bootcamp" with a duration tag, topic list, and call-to-action button.',
      requirements: [
        'Use semantic <article>, <header>, and <footer> elements.',
        'Include an unordered list of at least 3 modules.',
      ],
      difficulty: 'Easy',
      language: 'html',
      starterCode: `<!doctype html>\n<html>\n<head>\n  <style>\n    body { margin: 0; font-family: system-ui, sans-serif; background: #0f1116; color: #f4f5f7; display: grid; place-items: center; min-height: 100vh; }\n    article { background: #171922; border: 1px solid #2b2e3a; border-radius: 16px; padding: 24px; max-width: 360px; }\n  </style>\n</head>\n<body>\n  <article>\n    <h2>MERN Bootcamp</h2>\n    <p>Build full-stack apps from scratch.</p>\n  </article>\n</body>\n</html>`,
      expectedOutput: `A clean semantic article card with badge, title, 3-item module list, and Enroll Now CTA.`,
      solution: `<!doctype html>\n<html>\n<head>\n  <style>\n    body { margin: 0; font-family: system-ui, sans-serif; background: #0f1116; color: #f4f5f7; display: grid; place-items: center; min-height: 100vh; }\n    article { background: linear-gradient(155deg,#1b1e29,#12141c); border: 1px solid #2e3242; border-radius: 18px; padding: 24px; max-width: 360px; width: 90%; box-shadow: 0 24px 48px rgba(0,0,0,.45); }\n    .badge { display: inline-block; font-size: 11px; font-weight: 700; color: #b8f45b; background: rgba(184,244,91,.14); padding: 4px 10px; border-radius: 99px; }\n    h2 { margin: 12px 0 6px; font-size: 22px; }\n    p { margin: 0 0 14px; color: #9aa0ad; font-size: 14px; }\n    ul { padding-left: 18px; margin: 0 0 18px; color: #d5d8e2; font-size: 14px; line-height: 1.8; }\n    footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #272b38; padding-top: 14px; }\n    button { border: 0; border-radius: 10px; padding: 9px 16px; background: #b8f45b; color: #111; font-weight: 700; cursor: pointer; }\n  </style>\n</head>\n<body>\n  <article>\n    <header>\n      <span class="badge">12 WEEKS · LIVE</span>\n      <h2>Full-Stack MERN Bootcamp</h2>\n      <p>Master modern web development through daily coding practice.</p>\n    </header>\n    <section>\n      <ul>\n        <li>Modern JavaScript &amp; DOM</li>\n        <li>React Hooks &amp; Routing</li>\n        <li>Node.js, Express &amp; MongoDB</li>\n      </ul>\n    </section>\n    <footer>\n      <small style="color:#9aa0ad">Daily tasks included</small>\n      <button onclick="alert('Welcome to the MERN Bootcamp!')">Enroll Now →</button>\n    </footer>\n  </article>\n</body>\n</html>`,
      hints: ['Semantic HTML improves screen reader accessibility and SEO structure.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'html-d2-t1',
      techId: 'html5',
      dayNumber: 2,
      order: 1,
      title: 'Accessible Registration Form',
      description: 'Build an interactive HTML5 student sign-up form with validation and instant submit feedback.',
      question: 'Create a form containing Full Name, Email, Track selector (JavaScript/React/Node), and a Submit button that validates inputs and prints a confirmation message.',
      requirements: [
        'Connect every <label> with for/id attributes.',
        'Use required and type="email" validation.',
      ],
      difficulty: 'Easy',
      language: 'html',
      starterCode: `<!doctype html>\n<html>\n<body style="font-family:system-ui;background:#0f1116;color:#fff;padding:24px">\n  <h3>Student Registration</h3>\n  <form id="regForm">\n    <label for="name">Full Name</label><br/>\n    <input id="name" required placeholder="Your name" /><br/><br/>\n    <button type="submit">Register</button>\n  </form>\n  <p id="msg"></p>\n</body>\n</html>`,
      expectedOutput: `A styled registration form with accessible labels and live confirmation text after submitting.`,
      solution: `<!doctype html>\n<html>\n<head>\n  <style>\n    body { margin: 0; font-family: system-ui, sans-serif; background: #0f1116; color: #f4f5f7; display: grid; place-items: center; min-height: 100vh; }\n    form { width: min(360px, 92%); background: #161923; border: 1px solid #2b2f3d; border-radius: 16px; padding: 22px; }\n    label { display: block; font-size: 12px; color: #9ea4b2; margin: 12px 0 5px; font-weight: 600; }\n    input, select { width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 10px; border: 1px solid #303546; background: #101219; color: #fff; }\n    button { width: 100%; margin-top: 16px; padding: 11px; border: 0; border-radius: 10px; background: #b8f45b; color: #111; font-weight: 700; cursor: pointer; }\n    #msg { margin-top: 12px; font-size: 13px; color: #b8f45b; min-height: 18px; }\n  </style>\n</head>\n<body>\n  <form id="regForm">\n    <h3 style="margin:0 0 6px">Student Registration</h3>\n    <label for="name">Full Name</label>\n    <input id="name" type="text" required placeholder="Arun Kumar" />\n    <label for="email">Email Address</label>\n    <input id="email" type="email" required placeholder="arun@institute.edu" />\n    <label for="track">Learning Track</label>\n    <select id="track"><option>JavaScript</option><option>React JS</option><option>Node.js</option></select>\n    <button type="submit">Create Student Account</button>\n    <div id="msg"></div>\n  </form>\n  <script>\n    document.getElementById('regForm').addEventListener('submit', (e) => {\n      e.preventDefault();\n      const name = document.getElementById('name').value;\n      const track = document.getElementById('track').value;\n      document.getElementById('msg').textContent = 'Registered ' + name + ' for ' + track + '!';\n      console.log('Form submitted:', { name, track });\n    });\n  </script>\n</body>\n</html>`,
      hints: ['Call e.preventDefault() inside the submit event listener so the page updates cleanly.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'css-d1-t1',
      techId: 'css3',
      dayNumber: 1,
      order: 1,
      title: 'Responsive Flexbox Pricing Row',
      description: 'Design three crisp glassmorphism pricing cards with hover lift and an active highlight border.',
      question: 'Use CSS Flexbox with gap and flex-wrap to lay out Starter, Pro, and Institute cards with smooth hover elevation.',
      requirements: [
        'Use display: flex with gap and flex-wrap: wrap.',
        'Add transform: translateY(-6px) on hover.',
      ],
      difficulty: 'Medium',
      language: 'css',
      starterCode: `body { margin: 0; font-family: system-ui, sans-serif; background: #0c0e14; color: #f4f5f7; padding: 28px; }\n.row { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }\n.card { width: 180px; padding: 20px; border-radius: 16px; background: #151822; border: 1px solid #2b2f3f; transition: transform .25s ease, border-color .25s ease; }\n.card:hover { transform: translateY(-6px); border-color: #b8f45b; }`,
      expectedOutput: `Three responsive Flexbox cards that wrap smoothly on narrow viewports and lift on hover with lime accent borders.`,
      solution: `body { margin: 0; font-family: system-ui, sans-serif; background: radial-gradient(circle at top,#1d2335,#0c0e14 60%); color: #f4f5f7; padding: 32px 20px; min-height: 100vh; box-sizing: border-box; }\n.grid { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }\n.card { width: 170px; padding: 22px; border-radius: 18px; background: rgba(24,27,38,.85); border: 1px solid #2d3244; transition: transform .28s cubic-bezier(.2,.8,.2,1), border-color .28s, box-shadow .28s; }\n.card:hover { transform: translateY(-8px); border-color: #b8f45b; box-shadow: 0 20px 40px rgba(184,244,91,.14); }\n.card h3 { margin: 0 0 6px; font-size: 16px; }\n.card p { margin: 0; color: #9aa0b0; font-size: 13px; line-height: 1.5; }\n.badge { display: inline-block; margin-bottom: 12px; font-size: 10px; font-weight: 700; letter-spacing: 1px; color: #b8f45b; }`,
      hints: ['Combine transition on transform and box-shadow for tactile card lifts.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'css-d2-t1',
      techId: 'css3',
      dayNumber: 2,
      order: 1,
      title: 'CSS Grid Bento Animation Card',
      description: 'Craft a modern animated glowing badge and smooth keyframe pulse effect.',
      question: 'Style a bento layout featuring a subtle animated gradient border and pulsing status dot using @keyframes.',
      requirements: [
        'Define at least one @keyframes animation.',
        'Respect prefers-reduced-motion.',
      ],
      difficulty: 'Medium',
      language: 'css',
      starterCode: `@keyframes pulseGlow {\n  0%, 100% { transform: scale(1); opacity: 1; }\n  50% { transform: scale(1.25); opacity: .65; }\n}\nbody { margin: 0; padding: 28px; background: #0c0e14; color: #fff; font-family: system-ui, sans-serif; }\n.card { padding: 22px; border-radius: 16px; background: #151822; border: 1px solid #2b2f3f; }`,
      expectedOutput: `Animated bento preview cards with glowing status pulse and reduced-motion accessibility support.`,
      solution: `@keyframes pulseGlow { 0%,100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(184,244,91,.6); } 50% { transform: scale(1.1); box-shadow: 0 0 0 8px rgba(184,244,91,0); } }\nbody { margin: 0; padding: 28px; background: #0c0e14; color: #f4f5f7; font-family: system-ui, sans-serif; }\n.grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(160px,1fr)); gap: 14px; }\n.card { padding: 20px; border-radius: 16px; background: linear-gradient(150deg,#191d2b,#12141c); border: 1px solid #2e3345; transition: transform .25s ease; }\n.card:hover { transform: translateY(-4px); border-color: #c7a2ff; }\n.badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; background: rgba(184,244,91,.15); color: #b8f45b; font-size: 10px; font-weight: 700; margin-bottom: 10px; }\n.badge::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: #b8f45b; animation: pulseGlow 1.8s infinite; }\n@media (prefers-reduced-motion: reduce) { .badge::before { animation: none; } }`,
      hints: ['Use box-shadow expansion in @keyframes for a crisp radar pulse effect.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'tw-d1-t1',
      techId: 'tailwind',
      dayNumber: 1,
      order: 1,
      title: 'Developer Metric Hero Card',
      description: 'Use utility-first classes to compose a bold metric card with gradient text and pill badges.',
      question: 'Style a responsive dark dashboard card with Tailwind-style utility classes showing streak count, completed tasks, and an action button.',
      requirements: [
        'Keep layout responsive on small and large screens.',
        'Include clear visual hierarchy and readable contrast.',
      ],
      difficulty: 'Easy',
      language: 'tailwind',
      starterCode: `<div class="min-h-screen bg-slate-950 text-white p-6 flex items-center justify-center">\n  <div class="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">\n    <span class="inline-block rounded-full bg-lime-400/15 px-3 py-1 text-xs font-semibold text-lime-300">TAILWIND LAB</span>\n    <h2 class="mt-4 text-2xl font-bold">Daily Coding Streak</h2>\n    <p class="mt-1 text-sm text-slate-400">Keep pushing your limits one day at a time.</p>\n    <div class="mt-5 grid grid-cols-2 gap-3">\n      <div class="rounded-xl bg-slate-800/70 p-4">\n        <div class="text-xs text-slate-400">Completed</div>\n        <div class="mt-1 text-2xl font-bold text-lime-300">24</div>\n      </div>\n      <div class="rounded-xl bg-slate-800/70 p-4">\n        <div class="text-xs text-slate-400">Streak</div>\n        <div class="mt-1 text-2xl font-bold text-violet-300">12d</div>\n      </div>\n    </div>\n    <button class="mt-5 w-full rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-bold text-slate-950">Continue Practice →</button>\n  </div>\n</div>`,
      expectedOutput: `A sleek slate utility-styled metric card with lime badge, 2-column stats grid, and bold action button.`,
      solution: `<div class="min-h-screen bg-slate-950 text-white p-6 flex items-center justify-center">\n  <div class="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">\n    <div class="flex items-center justify-between">\n      <span class="inline-block rounded-full bg-lime-400/15 px-3 py-1 text-xs font-semibold text-lime-300">ACTIVE TRACK</span>\n      <span class="text-xs text-slate-400">Week 3</span>\n    </div>\n    <h2 class="mt-4 text-2xl font-bold">Daily Coding Streak</h2>\n    <p class="mt-1 text-sm text-slate-400">Consistent daily practice turns syntax into instinct.</p>\n    <div class="mt-5 grid grid-cols-2 gap-3">\n      <div class="rounded-xl border border-slate-700/60 bg-slate-800/70 p-4">\n        <div class="text-xs text-slate-400">Tasks Done</div>\n        <div class="mt-1 text-2xl font-bold text-lime-300">24 / 30</div>\n      </div>\n      <div class="rounded-xl border border-slate-700/60 bg-slate-800/70 p-4">\n        <div class="text-xs text-slate-400">Current Streak</div>\n        <div class="mt-1 text-2xl font-bold text-violet-300">12 days</div>\n      </div>\n    </div>\n    <button class="mt-5 w-full rounded-xl bg-lime-400 px-4 py-2.5 text-sm font-bold text-slate-950">Continue Practice →</button>\n  </div>\n</div>`,
      hints: ['Our sandbox includes offline utility styles for Tailwind layout, spacing, color, and typography classes.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'node-d1-t1',
      techId: 'nodejs',
      dayNumber: 1,
      order: 1,
      title: 'REST API Response Builder',
      description: 'Simulate a backend Express handler that filters, sorts, and formats JSON task records safely.',
      question: 'Given an array of assignments, write getPublishedByDifficulty(list, level) returning only published items matching that difficulty sorted by day, and print the formatted JSON summary.',
      requirements: [
        'Exclude unpublished drafts.',
        'Sort ascending by day number.',
        'Log total count and task titles.',
      ],
      difficulty: 'Medium',
      language: 'node',
      starterCode: `const assignments = [\n  { title: "Closures", day: 3, difficulty: "Medium", published: true },\n  { title: "Draft Hooks", day: 2, difficulty: "Medium", published: false },\n  { title: "Array Filter", day: 1, difficulty: "Medium", published: true },\n  { title: "Variables", day: 1, difficulty: "Easy", published: true },\n];\n\n// Write getPublishedByDifficulty and log summary\n`,
      expectedOutput: `Found 2 published Medium tasks:\nDay 1 - Array Filter\nDay 3 - Closures`,
      solution: `const assignments = [\n  { title: "Closures", day: 3, difficulty: "Medium", published: true },\n  { title: "Draft Hooks", day: 2, difficulty: "Medium", published: false },\n  { title: "Array Filter", day: 1, difficulty: "Medium", published: true },\n  { title: "Variables", day: 1, difficulty: "Easy", published: true },\n];\n\nfunction getPublishedByDifficulty(list, level) {\n  return list\n    .filter((item) => item.published && item.difficulty === level)\n    .sort((a, b) => a.day - b.day);\n}\n\nconst result = getPublishedByDifficulty(assignments, "Medium");\nconsole.log(\`Found \${result.length} published Medium tasks:\`);\nresult.forEach((item) => console.log(\`Day \${item.day} - \${item.title}\`));`,
      hints: ['Chain .filter() and .sort((a, b) => a.day - b.day) without mutating the original array.'],
      published: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  return {
    version: 1,
    technologies,
    days,
    tasks,
    student: {
      profile: {
        name: 'Institute Student',
        email: 'student@coderoom.local',
        batch: 'MERN Stack Cohort',
        bio: 'Practicing daily coding exercises across JavaScript, React, HTML, CSS, Tailwind, and Node.js.',
        dailyGoal: 3,
      },
      settings: {
        theme: 'dark',
        editorFontSize: 13,
        tabSize: 2,
        wordWrap: false,
        reducedMotion: false,
      },
      completedIds: ['js-d1-t1'],
      bookmarks: ['js-d2-t2', 'react-d2-t1'],
      notes: {
        'js-d1-t1': 'Remember to prefer const by default and let only when reassigning.',
      },
      drafts: {},
      history: [
        {
          id: uid('act'),
          type: 'complete',
          targetType: 'task',
          targetId: 'js-d1-t1',
          title: 'Student Profile Console Formatter',
          techId: 'javascript',
          timestamp: ts,
        },
      ],
    },
    admin: {
      username: 'admin',
      displayName: 'Lead Instructor',
      passwordHash: hashPassword(initialPassword),
      sessionSecret: process.env.SESSION_SECRET || createSessionSecret(),
    },
  };
}

let cachedDb = null;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function loadDb() {
  if (cachedDb) return cachedDb;
  ensureDir();
  if (!fs.existsSync(DB_FILE)) {
    cachedDb = createSeedData();
    saveDb(cachedDb);
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed.admin?.sessionSecret) {
      parsed.admin = {
        ...createSeedData().admin,
        ...parsed.admin,
        sessionSecret: createSessionSecret(),
      };
    }
    cachedDb = parsed;
    return cachedDb;
  } catch {
    cachedDb = createSeedData();
    saveDb(cachedDb);
    return cachedDb;
  }
}

export function saveDb(db = cachedDb) {
  ensureDir();
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = db;
  return db;
}

export function makeId(prefix) {
  return uid(prefix);
}

export function publicStudentSnapshot(db) {
  return db.student;
}

export function pushHistory(db, entry) {
  db.student.history = [
    {
      id: uid('act'),
      timestamp: now(),
      ...entry,
    },
    ...(db.student.history || []).filter(
      (h) => !(h.type === entry.type && h.targetId === entry.targetId && entry.type === 'view')
    ),
  ].slice(0, 60);
}
