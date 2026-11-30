# Hinweise zum Monitoring mit Prometheus und Grafana

[Juergen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)

## Vorbereitung

Die Datei `grafana.db` muss existieren und leer sein.

Mit _Docker Compose_ werden die diversen Backend-Server gestartet:

- PostgreSQL als DB-Server
- Mailpit als Mailserver
- Keycloak als Authorization-Server
- Grafana Tempo für Tracing

Danach startet man den Appserver "patient": `uv run patient`.
Nun produziert man Requests, z.B. mit dem Skript `generate-load.py`.
Für Metriken startet man ggf. den Docker Container für _Prometheus_.
Schließlich startet man den Docker Container für _Grafana_.

## Grafana: Dashboards zur Visualisierung

Mit der URL `http://localhost:3333` gemäß der Port-Konfiguration in `compose.yml` greift man
auf den Grafana-Server zu.

Ob die Datenquellen für _Grafana Tempo_ und _Prometheus_ verfügbar sind, kann man überprüfen,
indem man auf den Menüpunkt _Data Sources_ klickt.

Das Grafana-Plugin _grafana-exploretraces-app_ wurde durch `compose.yml` beim initialen Start
von _Grafana_ mitinstalliert, so dass der Menüpunkt _Drilldown_ verfügbar ist:

- Im Unterpunkt _Metrics_ werden die durch _Prometheus_ verfügbaren Metriken visualisiert.
- Im Unterpunkt _Traces_ werden die durch _Grafana Tempo_ verfügbaren Traces visualisiert.

**BEACHTE**: Grafana nutzt als Default-Port _3000_ und damit denselben Port wie
JavaScript-basierte Serveranwendungen mit _Node_, _Express_, _Hono_, _Nest_, _Bun_ oder
_Next_.

## SQLite als DB-System

Grafana speichert die anfallenden Daten in mit dem "Embedded" DB-System _SQLite_
in der Datei `grafana.db`. Durch einen Doppelklick auf `grafana.db` kann man den DB-Inhalt
mit VS Code und der Erweiterung _SQLite Viewer_ inspizieren.
