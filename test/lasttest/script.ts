// oxlint-disable max-lines
// oxlint-disable func-style
// oxlint-disable no-magic-numbers
// Copyright (C) 2024 - present Juergen Zimmermann, Hochschule Karlsruhe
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

import { TLS_1_3, get, post, query } from 'k6/http'; // DevSkim: ignore DS440000
import { type BuchNeuType } from '../../src/buch/validation/buch-validation.mts';
import { type Options } from 'k6/options';
// @ts-expect-error https://github.com/grafana/k6-jslib-testing
import { expect } from 'https://jslib.k6.io/k6-testing/0.6.1/index.js';
import { generateISBN } from './isbn_generate.ts';
import { sleep } from 'k6';

const baseUrl = 'https://localhost:3000';
const restUrl = `${baseUrl}/rest`;
const graphqlUrl = `${baseUrl}/graphql`;
const dbPopulateUrl = `${baseUrl}/dev/db_populate`;

const tokenUrl = 'https://localhost:8843/realms/javascript/protocol/openid-connect/token';
const headerformUrlencoded = { 'Content-Type': 'application/x-www-form-urlencoded' };
const clientSecret = __ENV['CLIENT_SECRET'];
if (!clientSecret) {
    throw new Error('CLIENT_SECRET is not set');
}

const tlsDir = '../../src/config/tls';
const cert = open(`${tlsDir}/certificate.crt`);
const key = open(`${tlsDir}/key.pem`);

const ids = [1, 20, 30, 40, 50, 60, 70, 80, 90];
const titelArray = ['a', 'l', 't', 'i', 'v'];
const titelNichtVorhanden = ['qqq', 'xxx', 'yyy', 'zzz'];
const isbns = [
    '978-3-897-22583-1',
    '978-3-827-31552-6',
    '978-0-201-63361-0',
    '978-0-007-09732-6',
    '978-3-824-40481-0',
    '978-3-540-43081-0',
];
const schlagwoerter = ['javascript', 'typescript', 'java', 'python'];
const neuesBuch: Omit<BuchNeuType, 'datum'> & {
    datum: string;
} = {
    isbn: 'TBD',
    rating: 1,
    art: 'HARDCOVER',
    preis: 111.11,
    rabatt: 0.011,
    lieferbar: true,
    datum: '2025-02-28T00:00:00Z',
    homepage: 'https://post.rest',
    schlagwoerter: [],
    titel: {
        titel: 'Titelk6',
        untertitel: 'untertitelk6',
    },
    abbildungen: [
        {
            beschriftung: 'Abb. 1: k6',
            contentType: 'img/png',
        },
    ],
};

// https://grafana.com/docs/k6/latest/using-k6/test-lifecycle
export function setup() {
    const tokenInput = `username=admin&password=p&grant_type=password&client_id=javascript-client&client_secret=${clientSecret}`;
    const { status, body } = post<'text'>(tokenUrl, tokenInput, {
        headers: headerformUrlencoded,
    });

    let token: string;
    if (status === 200) {
        token = JSON.parse(body).access_token;
        console.log(`token=${token}`);
    } else {
        throw new Error(`setup fuer adminToken: status=${status}, body=${body}`);
    }

    const headers = { Authorization: `Bearer ${token}` };
    const res = query(dbPopulateUrl, null, { headers });
    if (res.status === 200) {
        console.log('DB neu geladen');
    } else {
        throw new Error(`setup fuer db_populate: status=${res.status}, body=${res.body}`);
    }
}

const rampUpDuration = '5s';
const steadyDuration = '22s';
const rampDownDuration = '3s';

export const options: Options = {
    batchPerHost: 50,
    // httpDebug: 'headers',

    scenarios: {
        get_id: {
            exec: 'getById',
            executor: 'ramping-vus', // "Ramp up" zu Beginn und "Ramp down" am Ende des Testintervalls
            stages: [
                { target: 2, duration: rampUpDuration }, // "traffic ramp-up": schrittweise von 0 auf 2 User in 5 Sek
                { target: 2, duration: steadyDuration }, // 2 User fuer den eigentlichen Lasttest
                { target: 0, duration: rampDownDuration }, // "ramp-down": schrittweise auf 0 User
            ],
        },
        get_id_not_modified: {
            exec: 'getByIdNotModified',
            executor: 'ramping-vus', // "Ramp up" zu Beginn und "Ramp down" am Ende des Testintervalls
            stages: [
                { target: 5, duration: rampUpDuration },
                { target: 5, duration: steadyDuration },
                { target: 0, duration: rampDownDuration },
            ],
        },
        get_titel: {
            exec: 'getByTitel',
            executor: 'ramping-vus',
            stages: [
                { target: 20, duration: rampUpDuration },
                { target: 20, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        get_isbn: {
            exec: 'getByISBN',
            executor: 'ramping-vus',
            stages: [
                { target: 10, duration: rampUpDuration },
                { target: 10, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        get_schlagwort: {
            exec: 'getBySchlagwort',
            executor: 'ramping-vus',
            stages: [
                { target: 15, duration: rampUpDuration },
                { target: 15, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        query_titel: {
            exec: 'queryByTitel',
            executor: 'ramping-vus',
            stages: [
                { target: 5, duration: rampUpDuration },
                { target: 5, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        query_isbn: {
            exec: 'queryByISBN',
            executor: 'ramping-vus',
            stages: [
                { target: 4, duration: rampUpDuration },
                { target: 4, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        post_buch: {
            exec: 'postBuch',
            executor: 'ramping-vus',
            stages: [
                { target: 3, duration: rampUpDuration },
                { target: 3, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        graphql_query_buch: {
            exec: 'graphqlQueryBuch',
            executor: 'ramping-vus',
            stages: [
                { target: 3, duration: rampUpDuration },
                { target: 3, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        graphql_query_buecher: {
            exec: 'graphqlQueryBuecher',
            executor: 'ramping-vus',
            stages: [
                { target: 5, duration: rampUpDuration },
                { target: 5, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        graphql_query_buecher_nicht_vorhanden: {
            exec: 'graphqlQueryBuecherNichtVorhanden',
            executor: 'ramping-vus',
            stages: [
                { target: 2, duration: rampUpDuration },
                { target: 2, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },

        // Scenarios mit 404 NOT_FOUND -> http_req_failed
        // https://community.grafana.com/t/http-req-failed-reporting-passes-as-failures/94807/3
        get_titel_nicht_vorhanden: {
            exec: 'getByTitelNichtVorhanden',
            executor: 'ramping-vus',
            stages: [
                { target: 3, duration: rampUpDuration },
                { target: 3, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
        query_titel_nicht_vorhanden: {
            exec: 'queryByTitelNichtVorhanden',
            executor: 'ramping-vus',
            stages: [
                { target: 1, duration: rampUpDuration },
                { target: 1, duration: '22s' },
                { target: 0, duration: rampDownDuration },
            ],
        },
    },

    // https://grafana.com/docs/k6/latest/using-k6/protocols/ssl-tls/ssl-tls-client-certificates
    tlsAuth: [
        {
            cert,
            key,
        },
    ],
    tlsVersion: TLS_1_3, // DevSkim: ignore DS440000
    insecureSkipTLSVerify: true,
};

// HTTP-Requests mit Ueberpruefungen

// GET /rest/<id>
export function getById() {
    // https://stackoverflow.com/questions/4550505/getting-a-random-value-from-a-javascript-array
    // alternativ: https://jslib.k6.io und https://grafana.com/docs/k6/latest/javascript-api/jslib/utils
    const id = ids[Math.floor(Math.random() * ids.length)]; // zwischen 0 und 1
    const response = get(`${restUrl}/${id}`);

    const { status, headers } = response;
    // expect ab k6 1.2.0
    // https://github.com/grafana/k6/releases/tag/v1.2.0
    // https://github.com/grafana/k6/issues/4067
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1); // Denkzeit simulieren
}

// GET /rest/<id> mit If-None-Match
export function getByIdNotModified() {
    // https://stackoverflow.com/questions/4550505/getting-a-random-value-from-a-javascript-array
    const id = ids[Math.floor(Math.random() * ids.length)]; // zwischen 0 und 1
    const headers: Record<string, string> = {
        'If-None-Match': '"0"',
    };
    const response = get(`${restUrl}/${id}`, { headers });

    expect(response.status).toBe(304);
    sleep(1);
}

// GET /rest?title=<value>
export function getByTitel() {
    const titel = titelArray[Math.floor(Math.random() * titelArray.length)];
    const response = get(`${restUrl}?titel=${titel}`);

    const { status, headers } = response;
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1);
}

// 404 GET /rest?title=<value>
// Statuscodes mit 4xx und 5xx fuehren zu http_req_failed
// https://grafana.com/docs/k6/latest/using-k6/metrics/create-custom-metrics
// https://grafana.com/docs/k6/latest/javascript-api/k6-metrics/counter
export function getByTitelNichtVorhanden() {
    const titel = titelNichtVorhanden[Math.floor(Math.random() * titelNichtVorhanden.length)];
    const response = get(`${restUrl}?titel=${titel}`);

    expect(response.status).toBe(404);
    sleep(1);
}

// GET /rest?isbn=<value>
export function getByISBN() {
    const isbn = isbns[Math.floor(Math.random() * isbns.length)];
    const response = get(`${restUrl}?isbn=${isbn}`);

    const { status, headers } = response;
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1);
}

// GET /rest?<schlagwort>=true
export function getBySchlagwort() {
    const schlagwort = schlagwoerter[Math.floor(Math.random() * schlagwoerter.length)];
    const response = get(`${restUrl}?${schlagwort}=true`);

    const { status, headers } = response;
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1);
}

// QUERY /rest
export function queryByTitel() {
    const titel = titelArray[Math.floor(Math.random() * titelArray.length)];
    const body = { titel };
    const response = query(restUrl, JSON.stringify(body));

    const { status, headers } = response;
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1);
}

// 404 QUERY /rest
// Statuscodes mit 4xx und 5xx fuehren zu http_req_failed
// https://grafana.com/docs/k6/latest/using-k6/metrics/create-custom-metrics
// https://grafana.com/docs/k6/latest/javascript-api/k6-metrics/counter
export function queryByTitelNichtVorhanden() {
    const titel = titelNichtVorhanden[Math.floor(Math.random() * titelNichtVorhanden.length)];
    const body = { titel };
    const response = query(restUrl, JSON.stringify(body));

    expect(response.status).toBe(404);
    sleep(1);
}

// QUERY /rest
export function queryByISBN() {
    const isbn = isbns[Math.floor(Math.random() * isbns.length)];
    const body = { isbn };
    const response = query(restUrl, JSON.stringify(body));

    const { status, headers } = response;
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1);
}

// POST /rest
export function postBuch() {
    const schlagwort = schlagwoerter[Math.floor(Math.random() * schlagwoerter.length)];
    const buch = { ...neuesBuch };
    buch['isbn'] = generateISBN();
    buch['schlagwoerter'] = [schlagwort?.toUpperCase() ?? 'N/A'];

    const tokenInput = `username=admin&password=p&grant_type=password&client_id=javascript-client&client_secret=${clientSecret}`;
    const tokenResponse = post<'text'>(tokenUrl, tokenInput, {
        headers: headerformUrlencoded,
    });
    expect(tokenResponse.status).toBe(200);
    const token = JSON.parse(tokenResponse.body).access_token;

    const requestHeaders = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
    };
    const response = post(restUrl, JSON.stringify(buch), {
        headers: requestHeaders,
    });

    const { status, headers } = response;
    expect(status).toBe(201);
    expect(headers['Location']).toContain(restUrl);
    sleep(1);
}

// POST /graphql query "buch"
export function graphqlQueryBuch() {
    const id = ids[Math.floor(Math.random() * ids.length)];
    const body = {
        query: `
            {
                buch(id: "${id}") {
                    version
                    isbn
                    rating
                    art
                    preis
                    lieferbar
                    datum
                    homepage
                    schlagwoerter
                    titel {
                        titel
                    }
                    rabatt(short: true)
                }
            }
        `,
    };
    const requestHeaders = { 'Content-Type': 'application/json' };

    const response = post(graphqlUrl, JSON.stringify(body), {
        headers: requestHeaders,
    });

    const { status, headers } = response;
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1);
}

// POST /graphql query "buecher"
export function graphqlQueryBuecher() {
    const titel = titelArray[Math.floor(Math.random() * titelArray.length)];
    const body = {
        query: `
            {
                buecher(suchparameter: {
                    titel: "${titel}"
                }) {
                    art
                    schlagwoerter
                    titel {
                        titel
                    }
                }
            }
        `,
    };
    const requestHeaders = { 'Content-Type': 'application/json' };

    const response = post(graphqlUrl, JSON.stringify(body), {
        headers: requestHeaders,
    });

    const { status, headers } = response;
    expect(status).toBe(200);
    expect(headers['Content-Type']).toContain('application/json');
    sleep(1);
}

// POST /graphql query "buecher" nicht gefunden
export function graphqlQueryBuecherNichtVorhanden() {
    const body = {
        query: `
            {
                buecher(suchparameter: {
                    titel: "NICHT_VORHANDEN"
                }) {
                    schlagwoerter
                }
            }
        `,
    };
    const headers = { 'Content-Type': 'application/json' };

    const response = post(graphqlUrl, JSON.stringify(body), { headers });

    expect(response.status).toBe(200);
    sleep(1);
}
