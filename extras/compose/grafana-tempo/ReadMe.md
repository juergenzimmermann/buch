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

Weiterhin werden in `src\patient\config\otel.mts` der Wrapper `withSpan()` für Tracing von
Router-Funktionen und `span()` als _Decorator Factory_ für Tracing von Service-und Repository-Funktionen
definiert.

## Konfiguration des Tempo-Servers

Bevor der Tempo-Server gestartet wird, müssen _Named Volumes_ zur Speicherung der anfallenden
Trace-Daten und mit den Konfigurationsdaten für z.B. die Ports für _HTTP_ und _gRPC_
angelegt werden:

```shell
    docker volume create tempo_data
    docker volume create tempo_config
```

Abschließend wird die Konfigurationsdatei in das _Named Volume_ `tempo_config` kopiert, um u.a. die
Ports für _HTTP_ und _gRPC_ zu definieren, über die Tracing-Daten empfangen werden können:

```shell
    cd extras\compose\grafana-tempo
    docker run --rm -v tempo_config:/tempo-config -v ./config.yaml:/source/config.yaml:ro `
        busybox cp /source/config.yaml /tempo-config/config.yaml
```

## Backend-Server

Mit _Docker Compose_ werden die diversen Backend-Server im Verzeichnis `extras\backend`
gestartet:

- PostgreSQL als DB-Server
- Mailpit als Mailserver
- Keycloak als Authorization-Server
- Grafana Tempo für Tracing

## Überprüfung

Ob der _Docker Container_ mit _Grafana Tempo_ "healthy" ist kann in einer weiteren
Shell mit `docker inspect --format '{{.State.Health.Status}}' tempo` geprüft
werden, wobei man im Verzeichnis `extras\compose\tempo` oder  `extras\compose\buch`
sein muss.

Mit der URL `http://localhost:3200/ready` kann man die _Readiness_ überprüfen,
und mit `http://localhost:3200/metrics` kann man sich die Metriken anzeigen lassen,
wenn im laufenden Betrieb Requests vom eigenen Server verarbeitet werden.
