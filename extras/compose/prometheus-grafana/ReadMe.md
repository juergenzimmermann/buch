# Hinweise zum Monitoring mit Prometheus und Grafana

[Juergen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)

Inhalt

- [Anpassungen für das eigene Projekt](#anpassungen-für-das-eigene-projekt)
- [Vorbereitung](#vorbereitung)
- [Server-Endpunkt für Prometheus](#server-endpunkt-für-prometheus)
- [Prometheus als Toolkit für Monitoring](#prometheus-als-toolkit-für-monitoring)
- [Grafana: Dashboards zur Visualisierung](#grafana-dashboards-zur-visualisierung)
- [SQLite als DB-System](#sqlite-als-db-system)

---

## Anpassungen für das eigene Projekt

In der Konfigurationsdatei `prometheus.yml` im Verzeichnis `extras\compose\prometheus-grafana`
muss man die Property `scrape_configs.static_configs.labels.application` auf den
Namen des eigenen Servers setzen.

## Vorbereitung

Das Verzeichnis `extras\compose\prometheus-grafana\prometheus` muss existieren
und im Verzeichnis `extras\compose\prometheus-grafana` muss man sicherstellen,
dass die Datei `grafana.db` existiert und leer ist.

Mit _Docker Compose_ werden die diversen Backend-Server gestartet:

- PostgreSQL als DB-Server
- Mailpit als Mail-Server
- Keycloak als Authorization-Server
- Prometheus für Monitoring und Grafana für Visualisierung

Danach startet man den eigenen Appserver mit `pnpm run dev` oder `pnpm start`.
Jetzt muss Last generiert werden bzw. Requests müssen erzeugt werden, z.B. durch
Aufruf des Skripts `node scripts/generate-load.mts`.

## Metriken

_Metriken_ sind _Messwerte_ entlang der _Zeitachse_, z.B. Anzahl Requests,
Antwortzeiten, Heap und RAM. Damit kann man im RZ beobachten, ob ein Server
ausgelastet oder sogar überlastet ist.

## Server-Endpunkt für Prometheus

Der Endpunkt `https://localhost:3000/prometheus` liefert Metriken für Prometheus
zum Monitoring (siehe Konfiguration der Hono-Applikation in `src/app.mts`).

## Prometheus als Toolkit für Monitoring

Mit der URL `http://localhost:9090` gemäß der Konfiguration in `compose.yml` im
Verzeichnis `extras\compose\prometheus-grafana` kann man nun die Metriken anzeigen,
die der Prometheus-Server über HTTP von einer Anwendung abruft ("Polling").
Port `3000`, Pfad `/prometheus` und TLS sind in der Konfigurationsdatei
`prometheus.yml` im Verzeichnis `extras\compose\prometheus-grafana` spezifiziert.

Zunächst ruft man die URL `http://localhost:9090` auf, gibt im Suchfeld
den Ausdruck `http_request_duration_seconds_bucket` ein und klickt den Button
`Execute` an. Dann sieht man die _Zeitreihen-Daten_ (= time-series data) im Format
von Prometheus. Im Tab _Graph_ kann man sich diese Daten auch grafisch visualisieren
lassen.

Welche URLs von Prometheus abgefragt werden, kann man sich in einem Webbrowser
mit `http://localhost:9090/targets` anzeigen lassen.

## Grafana: Dashboards zur Visualisierung

Mit der URL `http://localhost:3333` gemäß der Konfiguration in `compose.yml` greift man
auf den Grafana-Server zu. Das Grafana-Plugin _grafana-exploretraces-app_ wurde durch
`compose.yml` beim initialen Start von _Grafana_ mitinstalliert, so dass der Menüpunkt
_Drilldown_ verfügbar ist. Im Unterpunkt _Metrics_ werden die durch _Prometheus_
verfügbaren Metriken visualisiert.

**BEACHTE**: Grafana nutzt als Default-Port _3000_ und damit denselben Port wie
JavaScript-basierte Serveranwendungen mit _Node_, _Express_, _Hono_, _Nest_ oder
_Bun_.

### SQLite als DB-System

Grafana speichert die anfallenden Daten in mit dem "Embedded" DB-System _SQLite_
in der Datei `grafana.db`. Dort gibt es z.B. die Tabelle `dashboard` oder `user`.
Durch einen Doppelklick auf `grafana.db` kann man den DB-Inhalt mit IntelliJ IDEA inspizieren.
