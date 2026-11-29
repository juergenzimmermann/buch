# Hinweise zum Tracing mit Grafana Tempo

[Juergen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)

## Spans durch Hono

Die Hono-Anwendung erzeugt für jeden HTTP-Request einen Server-Span mit HTTP-Methode,
Route und Response-Status. Die OTLP-HTTP-Konfiguration steht in
`src\config\config.toml`:

```toml
[tracing]
https = false
host = "localhost" # oder "tempo" im selben Docker-Netzwerk
port = 4318
path = "/v1/traces"
serviceName = "buch"
```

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
