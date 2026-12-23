// Copyright (C) 2026 - present, Juergen Zimmermann, Hochschule Karlsruhe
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
// along with this program.  If not, see <https://www.gnu.org/licenses/>.

// k6 als Kind-Prozess von Node, damit .env mit dem "Client Secret" fuer Keycloak eingelesen wird

import { argv, env, exit } from 'node:process';
import { spawn } from 'node:child_process';

// oxlint-disable-next-line no-magic-numbers
const child = spawn('k6', ['run', 'test\\lasttest\\script.ts', ...argv.slice(2)], {
    env,
    stdio: 'inherit',
});

child.once('error', (error) => {
    console.error(error);
    exit(1);
});
child.once('exit', (code) => exit(code ?? 1));
