# Hinweise zum Tracing mit Grafana Tempo

[Juergen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)

## Spans durch Micrometer

Methoden von _Controller_- und _Service_-Klassen werden mit der Annotation
`@Observed` von _Micrometer_ markiert, um _Spans_ für einen _Trace_ zu definieren.
So kann später im laufenden Betrieb mit _Grafana_ eine _Latency Analyse_ durchgeführt
werden.

## Konfiguration in application.yml

In `application.yml` setzt man die Property `opentelemetry.tracing.export.otlp.endpoint`
auf den Wert `http://localhost:4318/v1/traces`, d.h. auf HTTP-Endpunkt für Grafana Tempo.

## Backend-Server

Mit _Docker Compose_ werden die diversen Backend-Server im Verzeichnis `extras\backend`
gestartet:

- PostgreSQL als DB-Server
- Mailpit als Mailserver
- Keycloak als Authorization-Server
- Grafana Tempo für Tracing

## Überprüfung

Mit der URL `http://localhost:3200/ready` kann man die _Readiness_ überprüfen,
und mit `http://localhost:3200/metrics` kann man sich die Metriken anzeigen lassen,
wenn im laufenden Betrieb Requests vom eigenen Server verarbeitet werden.
