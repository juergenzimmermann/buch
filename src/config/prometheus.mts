// oxlint-disable no-magic-numbers
// Copyright (C) 2026 - present Juergen Zimmermann, Hochschule Karlsruhe
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.

import { AggregationType, MeterProvider } from '@opentelemetry/sdk-metrics';
import { type Context, Hono, type Next } from 'hono';
import { PrometheusExporter, PrometheusSerializer } from '@opentelemetry/exporter-prometheus';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { defineMiddleware } from 'hono/factory';
import { getConfig } from './config.mts';
import { resourceFromAttributes } from '@opentelemetry/resources';

const { metrics } = await getConfig();

const exporter = new PrometheusExporter({ preventServerStart: true });
const serializer = new PrometheusSerializer('', false, undefined, false, true);

const meterProvider = new MeterProvider({
    resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: metrics.serviceName,
    }),
    readers: [exporter],
    views: [
        {
            instrumentName: 'http_request_duration_seconds',
            aggregation: {
                type: AggregationType.EXPLICIT_BUCKET_HISTOGRAM,
                options: {
                    boundaries: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
                },
            },
        },
    ],
});

const meter = meterProvider.getMeter(metrics.serviceName);

const httpRequestsTotal = meter.createCounter('http_requests_total', {
    description: 'Gesamte Anzahl an HTTP-Requests',
});

const httpRequestDurationSeconds = meter.createHistogram('http_request_duration_seconds', {
    description: 'Dauer von HTTP-Requests in Sekunden',
    unit: 's',
});

/**
 * Middleware für Hono, um bei einem eingegangenen Request Metriken für
 * Prometheus zu erzeugen.
 * @author [Jürgen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)
 */
// https://hono.dev/docs/guides/middleware
export const trackMetrics = defineMiddleware(async (c: Context, next: Next) => {
    const start = Date.now();
    const { path, method } = c.req;

    await next(); // oxlint-disable-line node/callback-return

    const { res } = c;
    const { status } = res;
    const duration = (Date.now() - start) / 1000;
    const attributes = { method, path, status_code: status };

    httpRequestsTotal.add(1, attributes);
    httpRequestDurationSeconds.record(duration, attributes);
});

/**
 * Router für die Metriken für Prometheus.
 * @author [Jürgen Zimmermann](mailto:Juergen.Zimmermann@h-ka.de)
 */
export const router = new Hono();

router.get('/', async (c) => {
    const { resourceMetrics, errors } = await exporter.collect();
    if (errors.length > 0) {
        throw new AggregateError(errors, 'Fehler beim Sammeln der Prometheus-Metriken');
    }

    return c.text(serializer.serialize(resourceMetrics));
});
