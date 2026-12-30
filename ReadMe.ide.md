# Hinweise zu VS Code und Grok Build

<!--
  Copyright (C) 2025 - present Juergen Zimmermann, Hochschule Karlsruhe

  This program is free software: you can redistribute it and/or modify
  it under the terms of the GNU General Public License as published by
  the Free Software Foundation, either version 3 of the License, or
  (at your option) any later version.

  This program is distributed in the hope that it will be useful,
  but WITHOUT ANY WARRANTY; without even the implied warranty of
  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
  GNU General Public License for more details.

  You should have received a copy of the GNU General Public License
  along with this program. If not, see <http://www.gnu.org/licenses/>.
-->

> Mit Chrome und der Erweiterung _Markdown Viewer_ https://chromewebstore.google.com/detail/markdown-viewer/ckkdlimhmcjmikdlpkmbgfkaikojcbjk?hl=de&pli=1
> kann man Markdown-Dateien mit der Endung `.md` schön lesen.
> Für diese Erweiterung muss man die Option _Zugriff auf Datei-URLs zulassen_
> aktivieren.

## Installation

_Visual Studio Code_ kann man von https://code.visualstudio.com/Download herunterladen.
_Grok Build_ kann man von https://grok.com/product/build herunterladen.
Natürlich kann auch WebStorm, IntelliJ IDEA, Visual Studio oder ... benutzt werden.

## Erweiterungen

Die folgenden _Erweiterungen_ (Menüpunkt am linken Rand) sind empfehlenswert.
Bei _VS Code_ sind die Erweiterungen über das entsprechende Icon am linken Rand erreichbar,
und bei _Grok Build_ am oberen Rand über dem _Explorer_ Teilfenster.

_GitHub Copilot_ ist seit 2026 in VS Code in VS Code enthalten und muss nicht separat
installiert werden.

- AsciiDoc
- Best TOML (für VS Code)
- Better Comments
- Bruno
- Codex – OpenAI’s coding agent
- Container Tools
- Docker DX (für VS Code)
- DotENV
- EditorConfig for VS Code
- Error Lens
- Even Better TOML (für Grok Build)
- German Language Pack for Visual Studio Code
- GitLens
- GraphQL: Syntax Highlighting
- HashiCorp HCL
- markdownLint
- Material Icon Theme
- Oxc
- PlantUML
- PostgreSQL
- PowerShell
- Pretty TypeScript Errors
- Rainbow CSV
- TypeScript 7
- TypeScript Importer
- Version Lens
- Vitest
- YAML

Wenn in der kostenlosen Variante von _GitHub Copilot Chat_ und _Codex – OpenAI’s coding agent_
die Anzahl der Anfragen pro Monat aufgebraucht ist, wird nach folgenden Zeiten zurückgesetzt:

- _GitHub Copilot Chat_: Reset zum 1. des nächsten Monats
- _Codex – OpenAI’s coding agent_: nach 4 Tagen

## Tipps

- `<Strg>#` : Kommentare setzen und entfernen
- `<F1>`: Die Kommandopalette erscheint
- `<Strg><Shift>v`: Vorschau für MarkDown und AsciiDoctor
- `<Alt>d`: Vorschau für PlantUml
- https://vscodecandothat.com: Kurze Videos zu VS Code
- https://www.youtube.com/watch?v=beNIDKgdzwQ: Video für Debugging

## Einstellungen bei VS Code

Man öffnet die Einstellungen über das Icon am linken Rand ganz unten und wählt den Menüpunkt
`Einstellungen` oder `Settings`. Danach im Suchfeld folgendes eingeben und jeweils den Haken setzen:

- editor.foldingImportsByDefault
- js/ts.inlayHints.variableTypes.enabled
- js/ts.inlayHints.propertyDeclarationTypes.enabled
- js/ts.inlayHints.parameterTypes.enabled
- js/ts.inlayHints.functionLikeReturnTypes.enabled

## Modelle für Grok Build

Laut https://docs.grok.com/build/agents-window/models-and-pricing ist es im _Free Plan_
nicht möglich "3rd Party Modelle" zu benutzen.
