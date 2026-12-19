# Hinweise zum Monitoring mit Prometheus und Grafana

[Juergen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)

## Metriken

_Metriken_ sind _Messwerte_ entlang der _Zeitachse_, z.B. Anzahl Requests,
Antwortzeiten, Heap und RAM. Damit kann man im RZ beobachten, ob ein Server
ausgelastet oder sogar überlastet ist.

## Backend-Server

Mit _Docker Compose_ werden die diversen Backend-Server gestartet:

- PostgreSQL als DB-Server
- Mailpit als Mailserver
- Keycloak als Authorization-Server
- Grafana Tempo für Tracing

## Vorbereitung

In der Konfigurationsdatei `prometheus.yml` muss man die Property
`scrape_configs.static_configs.labels.application` auf den Namen des eigenen Servers setzen.

Für den Docker-Container für _Prometheus_ werden _Named Volumes_ angelegt, um _Messwerte_
entlang der _Zeitachse_ (z.B. Anzahl Requests, Antwortzeiten, Heap und RAM) und auch um
den privaten Schlüssel und das Zertifikat für _HTTPS_ zu speichern:

```shell
    docker volume create prometheus_data
    docker volume create prometheus_https
```

Danach werden die Konfigurationsdateien für _HTTPS_ in das _Named Volume_ kopiert:

```shell
    cd extras\compose\prometheus
    docker run --rm -v prometheus_https:/prometheus_https -v ./web.yml:/source/web.yml:ro `
        busybox cp /source/web.yml /prometheus_https/web.yml
    docker run --rm -v prometheus_https:/prometheus_https -v ./certificate.crt:/source/certificate.crt:ro `
        busybox cp /source/certificate.crt /prometheus_https/certificate.crt
    docker run --rm -v prometheus_https:/prometheus_https -v ./private-key.pem:/source/private-key.pem:ro `
        busybox cp /source/private-key.pem /prometheus_https/private-key.pem
```

## Appserver unter Last

Danach startet man den Appserver mit z.B. `pnpm start`, nachdem man `pnpm tsc` ausgeführt hat.
Requests zur Emulation von Last produziert man z.B. mit dem Skript `node scripts\generate-load.mts`.

## Prometheus als Toolkit für Monitoring

Den Docker Container für _Prometheus_ startet man im Verzeichnis `extras\compose\prometheus` durch
`docker compose up`. Ob der _Docker Container_ mit _Prometheus_ "healthy" ist kann in einer weiteren
Shell mit `docker inspect --format '{{.State.Health.Status}}' prometheus` geprüft
werden, wobei man ebenfalls im Verzeichnis `extras\compose\prometheus` sein muss.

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
