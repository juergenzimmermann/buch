# Hinweise zu Grafana

[Juergen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)

## Backend-Server

Mit _Docker Compose_ werden die diversen Backend-Server gestartet:

- PostgreSQL als DB-Server
- Mailpit als Mailserver
- Keycloak als Authorization-Server
- Grafana Tempo für Tracing

## Vorbereitung

Die Datei `grafana.db` muss existieren und leer sein. In dieser Datei wird später durch
_Grafana_ eine _SQLite_-DB angelegt. Durch einen Doppelklick auf `grafana.db` kann man
später den DB-Inhalt mit _VS Code_ und der Erweiterung _SQLite Viewer_ inspizieren.

Für den Docker-Container für _Grafana_ werden _Named Volumes_ angelegt, um die Datenquellen
für _Grafana Tempo_ (für Tracing) und für _Prometheus_ (für Metriken) zu definieren
und auch um den privaten Schlüssel und das Zertifikat für _TLS_ bzw. _HTTPS_ zu speichern:

```shell
    docker volume create grafana_datasources
    docker volume create grafana_tls
```

Danach werden die Konfigurationsdateien in die _Named Volumes_ kopiert:

```shell
    cd extras\compose\grafana
    docker run --rm -v grafana_datasources:/grafana_datasources -v ./datasource.yml:/source/datasource.yml:ro `
        busybox cp /source/datasource.yml /grafana_datasources/datasource.yml
    docker run --rm -v grafana_tls:/grafana_tls -v ./certificate.crt:/source/certificate.crt:ro `
        busybox cp /source/certificate.crt /grafana_tls/certificate.crt
    docker run --rm -v grafana_tls:/grafana_tls -v ./private-key.pem:/source/private-key.pem:ro `
        busybox cp /source/private-key.pem /grafana_tls/private-key.pem
```

## Appserver unter Last

Danach startet man den Appserver "buch" durch z.B. `pnpm start`, nachdem man `pnpm tsc` ausgeführt hat.
Requests zur Emulation von Last produziert man z.B. mit dem Skript `extras\generate-load.ps1`.

## Grafana

Für Metriken zusätzlich zu den Traces für _Grafana Tempo_ kann man den Docker Container
für _Prometheus_ starten. Schließlich startet man den Docker Container für _Grafana_.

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
