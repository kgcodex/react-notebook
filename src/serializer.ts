import * as vscode from "vscode";
import { TextDecoder, TextEncoder } from "util";

interface RawCell {
  kind: vscode.NotebookCellKind;
  value: string;
  languageId: string;
}

function isRawCell(value: unknown): value is RawCell {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const cell = value as Record<string, unknown>;

  return (
    (cell.kind === vscode.NotebookCellKind.Code ||
      cell.kind === vscode.NotebookCellKind.Markup) &&
    typeof cell.value === "string" &&
    typeof cell.languageId === "string"
  );
}

export class ReactNotebookSerializer implements vscode.NotebookSerializer {
  /**
   * Convert the contents of a .reactbook file
   * into VS Code notebook data.
   */
  async deserializeNotebook(
    content: Uint8Array,
    token: vscode.CancellationToken,
  ): Promise<vscode.NotebookData> {
    if (token.isCancellationRequested) {
      return new vscode.NotebookData([]);
    }

    const text = new TextDecoder().decode(content);

    // An empty file becomes an empty notebook.
    if (!text.trim()) {
      return new vscode.NotebookData([]);
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(
        "Unable to open React Notebook: the file contains invalid JSON.",
      );
    }

    if (!Array.isArray(parsed)) {
      throw new Error(
        "Unable to open React Notebook: invalid notebook format.",
      );
    }

    if (!parsed.every(isRawCell)) {
      throw new Error(
        "Unable to open React Notebook: one or more cells have an invalid format.",
      );
    }

    const cells = parsed.map(
      (cell) =>
        new vscode.NotebookCellData(cell.kind, cell.value, cell.languageId),
    );

    return new vscode.NotebookData(cells);
  }

  /**
   * Convert VS Code notebook data into the JSON
   * format stored inside a .reactbook file.
   */
  async serializeNotebook(
    data: vscode.NotebookData,
    token: vscode.CancellationToken,
  ): Promise<Uint8Array> {
    if (token.isCancellationRequested) {
      return new Uint8Array();
    }

    const cells: RawCell[] = data.cells.map((cell) => ({
      kind: cell.kind,
      value: cell.value,
      languageId: cell.languageId,
    }));

    const content = JSON.stringify(cells, null, 2);

    return new TextEncoder().encode(content);
  }
}
