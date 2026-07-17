import * as vscode from "vscode";
import { transform } from "sucrase";

interface ReactNotebookPayload {
  compiledCode: string;
}

export class ReactNotebookController implements vscode.Disposable {
  private readonly controllerId = "react-notebook-controller";
  private readonly notebookType = "react-notebook";
  private readonly label = "React Runtime";

  private readonly supportedLanguages = ["javascriptreact", "typescriptreact"];

  private readonly controller: vscode.NotebookController;

  private executionOrder = 0;

  constructor() {
    this.controller = vscode.notebooks.createNotebookController(
      this.controllerId,
      this.notebookType,
      this.label,
    );

    this.controller.supportedLanguages = this.supportedLanguages;
    this.controller.supportsExecutionOrder = true;

    this.controller.executeHandler = this.executeCells.bind(this);
  }

  dispose(): void {
    this.controller.dispose();
  }

  /**
   * Execute all cells requested by VS Code.
   *
   * Cells are intentionally executed independently.
   */
  private async executeCells(cells: vscode.NotebookCell[]): Promise<void> {
    for (const cell of cells) {
      await this.executeCell(cell);
    }
  }

  /**
   * Execute a single React notebook cell.
   */
  private async executeCell(cell: vscode.NotebookCell): Promise<void> {
    const execution = this.controller.createNotebookCellExecution(cell);

    execution.executionOrder = ++this.executionOrder;
    execution.start(Date.now());

    try {
      /*
       * Check cancellation before doing any work.
       */
      if (execution.token.isCancellationRequested) {
        execution.end(undefined, Date.now());
        return;
      }

      const rawCode = cell.document.getText();

      if (!rawCode.trim()) {
        await execution.replaceOutput([]);
        execution.end(true, Date.now());
        return;
      }

      const transforms: ("typescript" | "jsx")[] =
        cell.document.languageId === "typescriptreact"
          ? ["typescript", "jsx"]
          : ["jsx"];

      const compiled = transform(rawCode, {
        transforms,
        jsxRuntime: "classic",
        production: true,
      });

      /*
       * The cell could have been cancelled while processing.
       *
       * Sucrase itself is synchronous, so cancellation cannot
       * interrupt transform(), but we can avoid publishing its result.
       */
      if (execution.token.isCancellationRequested) {
        execution.end(undefined, Date.now());
        return;
      }

      const payload: ReactNotebookPayload = {
        compiledCode: compiled.code,
      };

      const outputItem = vscode.NotebookCellOutputItem.json(
        payload,
        "application/vnd.reactbook",
      );

      const output = new vscode.NotebookCellOutput([outputItem]);

      await execution.replaceOutput([output]);

      execution.end(true, Date.now());
    } catch (error) {
      const normalizedError =
        error instanceof Error ? error : new Error(String(error));

      const output = new vscode.NotebookCellOutput([
        vscode.NotebookCellOutputItem.error(normalizedError),
      ]);

      await execution.replaceOutput([output]);

      execution.end(false, Date.now());
    }
  }
}
