# Hinweise zum Monitoring mit Prometheus und Grafana

[Juergen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)

## Anpassungen für das eigene Projekt

In der Konfigurationsdatei `prometheus.yml` muss man die Property
`scrape_configs.static_configs.labels.application` auf den Namen des eigenen Servers setzen.

## Vorbereitung

Das Verzeichnis `extras\compose\prometheus\prometheus-data` muss existieren.

Mit _Docker Compose_ werden die diversen Backend-Server gestartet:

- PostgreSQL als DB-Server
- Mailpit als Mailserver
- Keycloak als Authorization-Server
- Grafana Tempo

Danach startet man den Appserver _patient_ mit `uv run patient` und schließlich
den Docker Container für _Prometheus_ durch `docker compose up`.

Nun produziert man Requests, z.B. mit dem Skript `generate-load.py` aus dem
Verzeichnis `extras\compose\grafana`.

## Metriken

_Metriken_ sind _Messwerte_ entlang der _Zeitachse_, z.B. Anzahl Requests,
Antwortzeiten, Heap und RAM. Damit kann man im RZ beobachten, ob ein Server
ausgelastet oder sogar überlastet ist.

## Prometheus als Toolkit für Monitoring

Mit der URL `http://localhost:9090` gemäß der Konfiguration in `compose.yml` im
Verzeichnis `extras\compose\prometheus-grafana` kann man nun die Metriken anzeigen,
die der Prometheus-Server über HTTP von einer Anwendung abruft ("Polling").
Port `8000` und TLS sind in der Konfigurationsdatei `prometheus.yml` im Verzeichnis
`extras\compose\prometheus-grafana` spezifiziert.

Zunächst ruft man die URL `http://localhost:9090` auf, gibt im Suchfeld
den Ausdruck `http_request_duration_seconds_bucket` oder `http_request_duration_seconds_count`
ein und klickt den Button `Execute` an. Dann sieht man die _Zeitreihen-Daten_
(= time-series data) im Format von Prometheus. Im Tab _Graph_ kann man sich diese Daten
auch grafisch visualisieren lassen.

Welche URLs von Prometheus abgefragt werden, kann man sich in einem Webbrowser
mit `http://localhost:9090/targets` anzeigen lassen.
