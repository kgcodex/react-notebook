# React Notebook

**An interactive React playground built directly into Visual Studio Code.**

React Notebook lets you write and run React components inside notebook-style cells and instantly see the rendered UI below your code.

No project setup. No Vite. No Webpack. No `npm install`. Just create a notebook, write a component, and run it.

## ✨ Features

- ⚡ **Zero Configuration** — Start writing JSX or TSX immediately without creating a React project.
- 📓 **Notebook Experience** — Build and preview React components directly inside VS Code notebook cells.
- ⚛️ **Interactive React Components** — Use state, event handlers, and other React features just like you would in a regular React application.
- 🔷 **JSX & TSX Support** — Write components using JavaScript, TypeScript, JSX, or TSX syntax.
- 🎨 **Tailwind CSS Support** — Use Tailwind utility classes directly in your components with no configuration required.
- 🔒 **Isolated Cells** — Each cell runs independently, making it easy to experiment without affecting other cells.
- 🚀 **Fast Transpilation** — JSX and TypeScript syntax are transformed instantly using Sucrase.

## 🚀 Getting Started

### 1. Create a React Notebook

Create a new file with either of these extensions:

```text
.reactbook
.rnb
```

VS Code will automatically open the file as a React Notebook.

### 2. Add a Code Cell

Create a code cell and write a React component.

Your component must be exported as the default export:

```jsx
export default function App() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Hello React Notebook!</h1>
    </div>
  );
}
```

### 3. Run the Cell

Click the ▶ Play button next to the cell.

The rendered React component will appear directly below your code.

You can use standard React features such as:

State
Event handlers
Conditional rendering
Lists
JSX and TSX syntax
Tailwind CSS utility classes
🔷 TypeScript Support

React Notebook supports TypeScript syntax directly inside cells:

```tsx
interface GreetingProps {
  name: string;
}

function Greeting({ name }: GreetingProps) {
  return <h1 className="text-2xl font-bold">Hello, {name}!</h1>;
}

export default function App() {
  return <Greeting name="React Notebook" />;
}
```

TypeScript is transpiled at runtime. React Notebook currently does not perform full TypeScript type checking during cell execution.

## 🎨 Tailwind CSS

Tailwind CSS is available automatically, so you can use utility classes without creating a configuration file:

```jsx
export default function Card() {
  return (
    <div className="p-6 rounded-xl shadow-lg bg-white">
      <h2 className="text-xl font-bold">Zero-config styling</h2>

      <p className="text-gray-600 mt-2">Styled directly with Tailwind CSS.</p>
    </div>
  );
}
```

No Tailwind installation or configuration is required.

An internet connection is currently required to load Tailwind CSS.

## 📦 No Project Setup Required

React Notebook is designed for quick, isolated component experiments.

You do not need to create a React project or install project dependencies:

- No npm install
- No package.json
- No Vite
- No Webpack
- No node_modules

Just create a .reactbook or .rnb file and start experimenting.

## ⚠️ Current Limitations

React Notebook currently focuses on isolated, single-cell React components.

The following features are not yet supported:

- Importing local files such as ./Button.tsx
- Importing npm packages directly inside cells
- Sharing variables or components between cells
- Full TypeScript type checking

Each cell is intentionally executed independently.

## 📋 Requirements

Visual Studio Code 1.120.0 or later
Internet connection for Tailwind CSS

React component execution itself works locally without requiring a development server.

## 🤝 Contributing

Bug reports, feature requests, and contributions are welcome.

If you encounter an issue or have an idea for React Notebook, please open an issue on the GitHub repository.

## 📄 License

MIT
