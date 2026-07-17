import type { ActivationFunction } from "vscode-notebook-renderer";
import * as React from "react";
import { createRoot, Root } from "react-dom/client";

(window as any).React = React;

// Stores the active React root for each notebook output.
const rootStore = new Map<string, Root>();

// Stores a unique token for the latest render of each output.
// This prevents older async renders from replacing newer ones.
const renderTokens = new Map<string, symbol>();

interface CellErrorBoundaryProps {
  children?: React.ReactNode;
  onError: (error: Error) => void;
}

interface CellErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches errors thrown while rendering user React components.
 */
class CellErrorBoundary extends React.Component<
  CellErrorBoundaryProps,
  CellErrorBoundaryState
> {
  state: CellErrorBoundaryState = {
    error: null,
  };

  static getDerivedStateFromError(error: Error): CellErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error);
  }

  render() {
    if (this.state.error) {
      return null;
    }

    return this.props.children;
  }
}

/**
 * Convert any thrown value into a normal Error object.
 */
function normalizeError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }

  return new Error(String(error));
}

/**
 * Display a runtime/rendering error inside the cell output.
 */
function showError(container: HTMLElement, error: unknown): void {
  const normalizedError = normalizeError(error);

  const errorWrapper = document.createElement("div");

  errorWrapper.style.padding = "2px";
  errorWrapper.style.marginTop = "2px";
  errorWrapper.style.borderRadius = "2px";
  errorWrapper.style.background =
    "var(--vscode-inputValidation-errorBackground)";
  errorWrapper.style.border =
    "1px solid var(--vscode-inputValidation-errorBorder)";
  errorWrapper.style.color = "var(--vscode-errorForeground)";
  errorWrapper.style.fontFamily = "var(--vscode-editor-font-family)";
  errorWrapper.style.fontSize = "13px";

  const title = document.createElement("strong");
  title.textContent = "React Render Error";

  const message = document.createElement("div");

  message.style.marginTop = "2px";
  message.style.whiteSpace = "pre-wrap";
  message.textContent = normalizedError.message;

  errorWrapper.append(title, message);

  // Remove any previous error before displaying the new one.
  container.replaceChildren(errorWrapper);
}

/**
 * Unmount and remove an existing React root.
 */
function disposeRoot(outputId: string): void {
  const root = rootStore.get(outputId);

  if (!root) {
    return;
  }

  root.unmount();
  rootStore.delete(outputId);
}

export const activate: ActivationFunction = () => {
  /*
   * Load Tailwind once for the entire notebook renderer.
   */
  if (!document.getElementById("tailwind-cdn")) {
    const script = document.createElement("script");

    script.id = "tailwind-cdn";
    script.src = "https://cdn.tailwindcss.com";

    document.head.appendChild(script);
  }

  return {
    renderOutputItem(data, element) {
      const outputId = data.id;

      /*
       * Create a unique token for this render.
       *
       * If the user runs the cell again before an older render
       * finishes, this token will be replaced.
       */
      const renderToken = Symbol();

      renderTokens.set(outputId, renderToken);

      /*
       * Remove the previous React component if this cell
       * has already been rendered.
       */
      disposeRoot(outputId);

      const componentContainer = document.createElement("div");

      componentContainer.style.padding = "4px";

      const errorContainer = document.createElement("div");

      element.replaceChildren(componentContainer, errorContainer);

      /*
       * Parse and validate the payload received from
       * the notebook controller.
       */
      let payload: {
        compiledCode: string;
      };

      try {
        const parsed = JSON.parse(data.text());

        if (typeof parsed.compiledCode !== "string" || !parsed.compiledCode) {
          throw new Error("Compiled component code is missing.");
        }

        payload = parsed;
      } catch (error) {
        showError(errorContainer, error);
        return;
      }

      void (async () => {
        let blobUrl: string | undefined;

        try {
          /*
           * Convert the compiled JavaScript into an
           * importable ES module.
           */
          const blob = new Blob([payload.compiledCode], {
            type: "application/javascript",
          });

          blobUrl = URL.createObjectURL(blob);

          const module = await import(blobUrl);

          /*
           * Check whether this render is still the latest one.
           *
           * The user may have rerun or deleted the cell while
           * import() was executing.
           */
          if (renderTokens.get(outputId) !== renderToken) {
            return;
          }

          const App = module.default;

          /*
           * React components are normally functions.
           *
           * Objects are also allowed to support components
           * created using APIs such as React.memo().
           */
          if (!App || (typeof App !== "function" && typeof App !== "object")) {
            throw new Error('You must "export default" a React component.');
          }

          /*
           * Create the React root for this cell output.
           */
          const root = createRoot(componentContainer);

          /*
           * Check once more before storing the root.
           */
          if (renderTokens.get(outputId) !== renderToken) {
            root.unmount();
            return;
          }

          rootStore.set(outputId, root);

          /*
           * Render the user's component inside an error boundary.
           *
           * The error boundary catches errors that happen during
           * React's rendering process.
           */
          root.render(
            React.createElement(
              CellErrorBoundary,
              {
                onError(error: Error) {
                  /*
                   * Ignore errors from an old render.
                   */
                  if (renderTokens.get(outputId) !== renderToken) {
                    return;
                  }

                  showError(errorContainer, error);
                },
              },
              React.createElement(App),
            ),
          );
        } catch (error) {
          /*
           * Ignore errors from stale renders.
           */
          if (renderTokens.get(outputId) !== renderToken) {
            return;
          }

          showError(errorContainer, error);
        } finally {
          /*
           * Always release the Blob URL.
           *
           * This runs even if dynamic import() throws.
           */
          if (blobUrl) {
            URL.revokeObjectURL(blobUrl);
          }
        }
      })();
    },

    disposeOutputItem(id) {
      /*
       * A specific cell output was removed.
       */
      if (id) {
        /*
         * Removing the token invalidates any asynchronous
         * render that is still running.
         */
        renderTokens.delete(id);

        /*
         * Unmount the React component.
         */
        disposeRoot(id);

        return;
      }

      /*
       * The entire renderer/notebook is being disposed.
       *
       * Clearing the tokens invalidates every pending render.
       */
      renderTokens.clear();

      /*
       * Unmount every active React component.
       */
      for (const root of rootStore.values()) {
        root.unmount();
      }

      rootStore.clear();
    },
  };
};
