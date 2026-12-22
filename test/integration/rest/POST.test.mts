// oxlint-disable max-lines-per-function
// Copyright (C) 2016 - present Juergen Zimmermann, Hochschule Karlsruhe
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

import { BEARER, LOCATION, MAILSERVER_BASE_URL, MAILSERVER_TIMEOUT } from '../constants.mts';
import axios, { AxiosHeaders, type AxiosInstance, type AxiosResponse, HttpStatusCode } from 'axios';
import { beforeAll, describe, expect, test } from 'vitest';
import { type BuchNeuType } from '../../../src/buch/validation/buch-validation.mts';
import { type ProblemDetails } from '../../../src/problem-details.mts';
import { client } from './client.mts';
import { getToken } from '../token.mts';
import { idPattern } from '../../../src/buch/router/create-base-url.mts';

// -----------------------------------------------------------------------------
// T e s t d a t e n
// -----------------------------------------------------------------------------
const neuesBuch: Omit<BuchNeuType, 'datum'> & {
    datum: string;
} = {
    isbn: '978-0-007-00644-1',
    rating: 1,
    art: 'HARDCOVER',
    preis: 99.99,
    rabatt: 0.0123,
    lieferbar: true,
    datum: '2025-02-28T00:00:00Z',
    homepage: 'https://post.rest',
    schlagwoerter: ['JAVASCRIPT', 'TYPESCRIPT'],
    titel: {
        titel: 'Titelpost',
        untertitel: 'untertitelpos',
    },
    abbildungen: [
        {
            beschriftung: 'Abb. 1',
            contentType: 'img/png',
        },
    ],
};
const neuesBuchInvalid: Record<string, unknown> = {
    isbn: 'falsche-ISBN',
    rating: -1,
    art: 'UNSICHTBAR',
    preis: -1,
    rabatt: 2,
    lieferbar: true,
    datum: '12345-123-123',
    homepage: 'anyHomepage',
    titel: {
        titel: '?!',
        untertitel: 'Untertitelinvalid',
    },
};
const neuesBuchIsbnExistiert: Omit<BuchNeuType, 'datum'> & { datum: string } = {
    isbn: '978-3-897-22583-1',
    rating: 1,
    art: 'EPUB',
    preis: 99.99,
    rabatt: 0.09,
    lieferbar: true,
    datum: '2025-02-28T00:00:00Z',
    homepage: 'https://post.isbn/',
    schlagwoerter: ['JAVASCRIPT', 'TYPESCRIPT'],
    titel: {
        titel: 'Titelpostisbn',
        untertitel: 'Untertitelpostisbn',
    },
    abbildungen: [],
};

let webClientMailserver: AxiosInstance;

// -----------------------------------------------------------------------------
// T e s t s
// -----------------------------------------------------------------------------
// Test-Suite
describe('POST /rest', () => {
    let token: string;

    beforeAll(async () => {
        token = await getToken({ username: 'admin', password: 'p' });

        webClientMailserver = axios.create({
            baseURL: MAILSERVER_BASE_URL,
        });
        webClientMailserver.delete('/messages');
    });

    // oxlint-disable-next-line max-statements
    test('Neues Buch', async () => {
        // given
        const headers = new AxiosHeaders();
        headers.setAuthorization(`${BEARER} ${token}`);
        const params = new URLSearchParams({
            query: 'from: Joe.Doe@acme.com to:Foo.Bar@acme.com subject:"Neues Buch"',
        });
        const deadline = Date.now() + MAILSERVER_TIMEOUT;

        // when
        const response = await client.post('', neuesBuch, { headers });

        let bodyResponseMailserver;
        do {
            // oxlint-disable-next-line no-await-in-loop
            const responseMailserver = await webClientMailserver.get('/search', {
                params,
            });
            bodyResponseMailserver = responseMailserver.data;
            if (
                typeof bodyResponseMailserver === 'object' &&
                bodyResponseMailserver !== null &&
                Array.isArray(bodyResponseMailserver?.messages) &&
                bodyResponseMailserver?.messages?.length > 0
            ) {
                break;
            }
            if (Date.now() >= deadline) {
                throw new Error(
                    `Email wurde nicht in ${MAILSERVER_TIMEOUT} ms in Mailpit verarbeitet.`,
                );
            }

            // oxlint-disable-next-line no-await-in-loop no-empty-function
            await setTimeout(() => {}, 200);
        } while (true); // oxlint-disable-line no-constant-condition

        // then
        const { status } = response;

        expect(status).toBe(HttpStatusCode.Created);

        const responseHeaders = response.headers;
        const location = responseHeaders[LOCATION.toLowerCase()];

        expect(location).toBeDefined();

        // ID nach dem letzten "/"
        const indexLastSlash = location?.lastIndexOf('/') ?? -1;

        expect(indexLastSlash).not.toBe(-1);

        const idStr = location?.slice(indexLastSlash + 1);

        expect(idStr).toBeDefined();
        expect(idPattern.test(idStr ?? '')).toBe(true);

        // Subject der Emails ueberpruefen
        const { messages } = bodyResponseMailserver;
        messages.forEach((message: any) => {
            const subject = message['Subject'];

            expect(subject).toMatch(`Neues Buch ${idStr}`);
        });
    });

    test('Neues Buch mit ungueltigen Daten', async () => {
        // given
        const headers = new AxiosHeaders();
        headers.setAuthorization(`${BEARER} ${token}`);

        const expectedPaths = [
            'isbn',
            'rating',
            'art',
            'preis',
            'rabatt',
            'datum',
            'homepage',
            'titel',
        ];

        // when
        const { data, status }: AxiosResponse<ProblemDetails> = await client.post(
            '',
            neuesBuchInvalid,
            { headers },
        );

        // then
        expect(status).toBe(HttpStatusCode.UnprocessableContent);

        const { detail } = data;

        expect(detail).toBeDefined();
        expect(detail).toHaveLength(expectedPaths.length);

        const paths = detail.map((det: any) => det.path[0]);

        expect(paths).toStrictEqual(expect.arrayContaining(expectedPaths));
    });

    test('Neues Buch, aber die ISBN existiert bereits', async () => {
        // given
        const headers = new AxiosHeaders();
        headers.setAuthorization(`${BEARER} ${token}`);

        // when
        const { data, status }: AxiosResponse<ProblemDetails> = await client.post(
            '',
            neuesBuchIsbnExistiert,
            { headers },
        );

        // then
        expect(status).toBe(HttpStatusCode.UnprocessableContent);
        expect(data.detail).toStrictEqual(expect.stringContaining('ISBN'));
    });

    test.concurrent('Neues Buch, aber ohne Token', async () => {
        // when
        const { status } = await client.post('', neuesBuch);

        // then
        expect(status).toBe(HttpStatusCode.Unauthorized);
    });

    test.concurrent('Neues Buch, aber mit falschem Token', async () => {
        // given
        const headers = new AxiosHeaders();
        headers.setAuthorization(`${BEARER} FALSCHER_TOKEN`);

        // when
        const { status } = await client.post('', neuesBuch, { headers });

        // then
        expect(status).toBe(HttpStatusCode.Unauthorized);
    });

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    test.concurrent.todo('Abgelaufener Token', () => {});
});
