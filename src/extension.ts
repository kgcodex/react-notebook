import * as vscode from "vscode";
import { ReactNotebookSerializer } from "./serializer";
import { ReactNotebookController } from "./controller";

export function activate(context: vscode.ExtensionContext) {
  console.log("React Notebook Extension activated.");

  const serializerDisposable = vscode.workspace.registerNotebookSerializer(
    "react-notebook",
    new ReactNotebookSerializer(),
  );

  const controller = new ReactNotebookController();

  context.subscriptions.push(serializerDisposable, controller);
}

export function deactivate() {}
