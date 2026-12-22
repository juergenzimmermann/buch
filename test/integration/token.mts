// Copyright (C) 2025 - present Juergen Zimmermann, Hochschule Karlsruhe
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

import axios, { type AxiosResponse, HttpStatusCode } from 'axios';
import { getTestConfig } from './test-config.mts';

const testConfig = await getTestConfig();
const { clientId, clientSecret, host, https, port, realm } = testConfig.keycloak;

const schema = https ? 'https' : 'http';
const accessTokenUrl = `${schema}://${host}:${port}/realms/${realm}/protocol/openid-connect/token`;
const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };

// "Accept: APPLICATION_JSON" ist default https://axios.rest/pages/advanced/request-config.html#headers
const keycloakClient = axios.create({
    baseURL: accessTokenUrl,
    headers,
    httpVersion: 2,
    validateStatus: () => true,
});

export const getToken = async ({ username, password }: { username: string; password: string }) => {
    // https://www.keycloak.org/docs-api/latest/rest-api
    // https://stackoverflow.com/questions/62683482/keycloak-rest-api-call-to-get-access-token-of-a-user-through-admin-username-and
    // https://stackoverflow.com/questions/65714161/keycloak-generate-access-token-for-a-user-with-keycloak-admin
    const body = new URLSearchParams({
        username,
        password,
        grant_type: 'password',
        client_id: clientId,
        client_secret: clientSecret,
    });

    const { data, status }: AxiosResponse<{ access_token: string }> = await keycloakClient.post(
        '',
        body,
    );

    if (
        status !== HttpStatusCode.Ok ||
        data.access_token === undefined ||
        typeof data.access_token !== 'string'
    ) {
        console.error(`!!!accessTokenUrl=${accessTokenUrl}`);
        console.error(`!!!username=${username}, password=${password}`);
        console.error(`!!!status=${status}`);
        console.error('!!!body=%j', data);
        throw new Error('Statuscode ist nicht 200 oder kein String als Token');
    }
    return data.access_token;
};
