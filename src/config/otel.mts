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

import { type Context, type Next } from 'hono';
import { type Span, SpanStatusCode, trace } from '@opentelemetry/api';
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { defineMiddleware } from 'hono/handler';
import { getConfig } from './config.mts';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { routePath } from 'hono/route';

/**
 * Das Modul enthält das Objekt {@linkcode otelSdk} für das _SDK_ für _OpenTelemetry_.
 * @packageDocumentation
 */

const config = await getConfig();
const { https, host, port, path, serviceName } = config.tracing;
const schema = https ? 'https' : 'http';

/**
 * SDK für _OpenTelemetry_.
 */
export const otelSdk = new NodeSDK({
    resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: serviceName,
    }),

    traceExporter: new OTLPTraceExporter({
        url: `${schema}://${host}:${port}${path}`,
    }),
});

const tracer = trace.getTracer(serviceName);

/**
 * Middleware, so dass für jeden HTTP-Request ein Span erzeugt wird.
 */
export const traceRequests = defineMiddleware(async (c: Context, next: Next) => {
    const { method } = c.req;

    return await tracer.startActiveSpan(`HTTP ${method}`, async (span) => {
        span.setAttribute('http.request.method', method);

        try {
            await next(); // oxlint-disable-line node/callback-return

            const route = routePath(c, -1);
            if (route !== '*') {
                span.setAttribute('http.route', route);
                span.updateName(`${method} ${route}`);
            }

            span.setAttribute('http.response.status_code', c.res.status);
            if (c.res.status >= 500) {
                span.setStatus({ code: SpanStatusCode.ERROR });
            }
        } catch (err) {
            span.recordException(err instanceof Error ? err : String(err));
            span.setStatus({ code: SpanStatusCode.ERROR });
            throw err;
        } finally {
            span.end();
        }
    });
});

/**
 * Wrapper, um einen Span in einem Router zu definieren.
 * @param name Name des Span
 * @param callback auszuführender Code innerhalb des Spans
 * @returns Rückgabewert des auszuführenden Codes
 */
// oxlint-disable-next-line promise/prefer-await-to-callbacks
export const withSpan = <T,>(name: string, callback: (span: Span) => Promise<T>): Promise<T> =>
    tracer.startActiveSpan(name, async (span) => {
        try {
            // oxlint-disable-next-line promise/prefer-await-to-callbacks
            return await callback(span);
        } finally {
            span.end();
        }
    });

type AsyncFunction<This, Args extends unknown[], Result> = (
    this: This,
    ...args: Args
) => Promise<Result>;

/**
 * Decorator-Factory, um einen Wrapper für eine Funktion bereitzustellen, der einen _Span_ für eine
 * asynchrone Funktion im _Service_ oder _Repository_ erstellt.
 * @param name Name des Span
 * @param target zu dekorierende Funktion, die im Span aufgerufen wird
 * @returns dekorierte Funktion
 */
export const span =
    (name: string) =>
    <This, Args extends unknown[], Result>(
        target: AsyncFunction<This, Args, Result>,
    ): AsyncFunction<This, Args, Result> =>
        function (this: This, ...args: Args): Promise<Result> {
            return tracer.startActiveSpan(name, async (sp) => {
                try {
                    return await target.apply(this, args);
                } finally {
                    sp.end();
                }
            });
        };
