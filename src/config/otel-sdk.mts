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
// along with this program. If not, see <http://www.gnu.org/licenses/>.

import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { getConfig } from './config.mts';
import { resourceFromAttributes } from '@opentelemetry/resources';

/**
 * Das Modul enthält das Objekt {@linkcode otelSdk} für das _SDK_ für _OpenTelemetry_.
 * @packageDocumentation
 */

const config = await getConfig();
const { https, host, port, path, serviceName } = config.tracing;
const schema = https ? 'https' : 'http';

export const otelSdk = new NodeSDK({
    resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: serviceName,
    }),

    traceExporter: new OTLPTraceExporter({
        url: `${schema}://${host}:${port}${path}`,
    }),
});

otelSdk.start();
