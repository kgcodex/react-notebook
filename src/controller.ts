import * as vscode from "vscode";
import { transform } from "sucrase";

export class ReactNotebookController {
  readonly controllerId = "react-notebook-controller";
  readonly notebookType = "react-notebook";
  readonly label = "React Runtime";

  readonly supportedLanguages = ["javascriptreact", "typescriptreact"];

  private readonly _controller: vscode.NotebookController;
  private _executionOrder = 0;

  constructor() {
    // Register the controller with vs code
    this._controller = vscode.notebooks.createNotebookController(
      this.controllerId,
      this.notebookType,
      this.label,
    );

    // configure capabilities
    this._controller.supportedLanguages = this.supportedLanguages;
    this._controller.supportsExecutionOrder = true;

    // bind
    this._controller.executeHandler = this._executeAll.bind(this);
  }

  dispose() {
    this._controller.dispose();
  }

  // Handle multiple cell
  private async _executeAll(
    cells: vscode.NotebookCell[],
    _notebook: vscode.NotebookDocument,
    _controller: vscode.NotebookController,
  ): Promise<void> {
    for (let cell of cells) {
      await this._doExecution(cell);
    }
  }

  // Handle actual execution of a single cell
  private async _doExecution(cell: vscode.NotebookCell): Promise<void> {
    // Tell VS Code the cell is running (adds the spinning loading icon)
    const execution = this._controller.createNotebookCellExecution(cell);
    execution.executionOrder = ++this._executionOrder;
    execution.start(Date.now());

    // raw code written by the user
    const rawCode = cell.document.getText();

    try {
      // Transpile JSX/TSX
      const compiled = transform(rawCode, {
        transforms: ["typescript", "jsx"],
        jsxRuntime: "classic",
        production: true,
      });
      // Package the code into a payload
      const payload = {
        compiledCode: compiled.code,
        cellId: cell.document.uri.toString() + cell.index,
      };

      // Convert the payload to bytes and assign our custom MIME type
      const outputItem = new vscode.NotebookCellOutputItem(
        Buffer.from(JSON.stringify(payload)),
        "application/vnd.reactbook",
      );

      const output = new vscode.NotebookCellOutput([outputItem]);
      await execution.replaceOutput([output]);

      execution.end(true, Date.now());
    } catch (err: any) {
      const errorOutput = new vscode.NotebookCellOutput([
        vscode.NotebookCellOutputItem.error(err),
      ]);
      await execution.replaceOutput([errorOutput]);
      execution.end(false, Date.now());
    }
  }
}
