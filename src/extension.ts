import * as vscode from "vscode";
import { ReactNotebookController } from "./controller";
import { ReactNotebookSerializer } from "./serializer";

const NOTEBOOK_TYPE = "react-notebook";

const CREATE_NOTEBOOK_COMMAND = "react-notebook.createNotebook";

const CREATE_EXAMPLE_NOTEBOOK_COMMAND = "react-notebook.createExampleNotebook";

/**
 * Creates a new untitled React Notebook using
 * a packaged .reactbook file as its template.
 */
async function createNotebookFromTemplate(
  context: vscode.ExtensionContext,
  serializer: ReactNotebookSerializer,
  filename: string,
): Promise<void> {
  const templateUri = vscode.Uri.joinPath(
    context.extensionUri,
    "examples",
    filename,
  );

  const tokenSource = new vscode.CancellationTokenSource();

  try {
    // Read the packaged .reactbook template.
    const content = await vscode.workspace.fs.readFile(templateUri);

    // Deserialize the template into VS Code notebook data.
    const notebookData = await serializer.deserializeNotebook(
      content,
      tokenSource.token,
    );

    // Create a new untitled notebook from the template.
    // This prevents users from modifying the original
    // template packaged inside the extension.
    const document = await vscode.workspace.openNotebookDocument(
      NOTEBOOK_TYPE,
      notebookData,
    );

    await vscode.window.showNotebookDocument(document);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    void vscode.window.showErrorMessage(
      `Failed to create React Notebook: ${message}`,
    );
  } finally {
    // Clean up the cancellation token source.
    tokenSource.dispose();
  }
}

export function activate(context: vscode.ExtensionContext): void {
  const notebookSerializer = new ReactNotebookSerializer();

  /*
   * Register the .reactbook notebook serializer.
   */
  const serializerDisposable = vscode.workspace.registerNotebookSerializer(
    NOTEBOOK_TYPE,
    notebookSerializer,
  );

  /*
   * Register the React notebook execution controller.
   */
  const controller = new ReactNotebookController();

  /*
   * React Notebook: Create New React Notebook
   *
   * Creates a notebook using:
   * examples/getting-started.reactbook
   */
  const createNotebookCommand = vscode.commands.registerCommand(
    CREATE_NOTEBOOK_COMMAND,
    () =>
      createNotebookFromTemplate(
        context,
        notebookSerializer,
        "getting-started.reactbook",
      ),
  );

  /*
   * React Notebook: Create Example React Notebook
   *
   * Creates a notebook using:
   * examples/starter-examples.reactbook
   */
  const createExampleNotebookCommand = vscode.commands.registerCommand(
    CREATE_EXAMPLE_NOTEBOOK_COMMAND,
    () =>
      createNotebookFromTemplate(
        context,
        notebookSerializer,
        "starter-examples.reactbook",
      ),
  );

  context.subscriptions.push(
    serializerDisposable,
    controller,
    createNotebookCommand,
    createExampleNotebookCommand,
  );
}
