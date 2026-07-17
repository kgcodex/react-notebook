import * as vscode from "vscode";
import { TextDecoder, TextEncoder } from "util";

// Our JSON structure
interface RawCell {
  kind: vscode.NotebookCellKind;
  value: string;
  languageId: string;
}

export class ReactNotebookSerializer implements vscode.NotebookSerializer {
  // Read the file from disk and convert to vs code notebook cells
  async deserializeNotebook(
    content: Uint8Array,
    token: vscode.CancellationToken,
  ): Promise<vscode.NotebookData> {
    const contents = new TextDecoder().decode(content);

    let raw: RawCell[] = [];

    try {
      raw = contents ? JSON.parse(contents) : [];
    } catch (e) {
      raw = [];
    }

    // Map JSON into NotebookCellData
    const cells = raw.map(
      (item) =>
        new vscode.NotebookCellData(item.kind, item.value, item.languageId),
    );

    return new vscode.NotebookData(cells);
  }

  // Convert vs code notebook cells back into JSON for saving
  async serializeNotebook(
    data: vscode.NotebookData,
    token: vscode.CancellationToken,
  ): Promise<Uint8Array> {
    const contents: RawCell[] = data.cells.map((cell) => ({
      kind: cell.kind,
      languageId: cell.languageId,
      value: cell.value,
    }));

    return new TextEncoder().encode(JSON.stringify(contents, null, 2));
  }
}
