import type { ActivationFunction } from "vscode-notebook-renderer";
import * as React from "react";
import { createRoot, Root } from "react-dom/client";

(window as any).React = React;

const rootStore = new Map<string, Root>();

export const activate: ActivationFunction = (context) => {
  if (!document.getElementById("tailwind-cdn")) {
    const script = document.createElement("script");
    script.id = "tailwind-cdn";
    script.src = "https://cdn.tailwindcss.com";
    document.head.appendChild(script);
  }

  return {
    renderOutputItem(data, element) {
      const payload = JSON.parse(data.text());
      const outputId = data.id;

      if (rootStore.has(outputId)) {
        rootStore.get(outputId)?.unmount();
        rootStore.delete(outputId);
      }

      // payload.cellId to generate the unique HTML ID
      const containerId = `root-${payload.cellId.replace(/[^a-zA-Z0-9]/g, "")}`;
      element.innerHTML = `<div id="${containerId}" class="p-4"></div>`;
      const container = element.querySelector(`#${containerId}`);

      if (!container) {
        return;
      }

      (async () => {
        try {
          const blob = new Blob([payload.compiledCode], {
            type: "application/javascript",
          });
          const url = URL.createObjectURL(blob);
          const module = await import(url);

          // Blob cleanup
          URL.revokeObjectURL(url);

          const App = module.default;

          if (App && typeof App === "function") {
            const root = createRoot(container);

            rootStore.set(outputId, root);
            root.render(React.createElement(App));
          } else {
            container.innerHTML =
              '<div>Error: You must "export default" a React component.</div>';
          }
        } catch (err: any) {
          container.innerHTML = `<div>Render Error: ${err.message}</div>`;
        }
      })();
    },

    disposeOutputItem(id) {
      if (id) {
        // 1. User deleted a single cell output. Find it and unmount it safely.
        const root = rootStore.get(id);
        if (root) {
          root.unmount();
          rootStore.delete(id);
        }
      } else {
        // 2. User closed the file entirely. Nuke everything.
        rootStore.forEach((root) => {
          root.unmount();
        });
        rootStore.clear();
      }
    },
  };
};
