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

import { URL, fileURLToPath } from 'node:url';
import { loadConfig } from 'c12';
import process from 'node:process';
import { styleText } from 'node:util';
import { z } from 'zod';

const lenKeycloakSecret = 86;

// Zod-Schema fuer test-config.toml
const TestConfigSchema = z.object({
    keycloak: z.object({
        https: z.boolean().default(true),
        host: z.string().default('localhost'),
        // oxlint-disable-next-line no-magic-numbers
        port: z.number().int().min(1).max(65535).default(8443),
        realm: z.string().default('javascript'),
        clientId: z.string().default('javascript-client'),
        clientSecret: z
            .string()
            .min(lenKeycloakSecret)
            .max(lenKeycloakSecret)
            .prefault(
                () =>
                    process.env['CLIENT_SECRET']?.replace(/^CLIENT_SECRET=/u, '') ??
                    'FEHLER: CLIENT_SECRET in .env setzen',
            ),
    }),
    mail: z.object({
        host: z.string().default('localhost'),
        // oxlint-disable-next-line no-magic-numbers
        port: z.number().int().min(1).max(65535).default(8025),
        // oxlint-disable-next-line no-magic-numbers
        timeout: z.number().int().default(2_000),
    }),
});

export type TestConfig = z.infer<typeof TestConfigSchema>;

const tomlName = 'test-config.toml';
// "import.meta" nur bei ESM
// - in package.json das Feld "type" mit dem Wert "module"
// - Dateiendung .mts
// https://nodejs.org/api/esm.html
// http://2ality.com/2017/11/import-meta.html
const testConfigURL = new URL(import.meta.url);
const tomlURL = new URL(tomlName, testConfigURL);
const message = styleText(['black', 'bgWhite'], `${tomlName}:`);
console.log(`${message} ${tomlURL}`);

// Konfigurationsdaten aus "test-config.toml" durch "c12"
export const getTestConfig = async (): Promise<TestConfig> => {
    const { config } = await loadConfig<TestConfig>({
        name: 'config',
        configFile: fileURLToPath(tomlURL),
        configFileRequired: true,
        dotenv: true,
        schema: TestConfigSchema,
    });

    return config;
};
