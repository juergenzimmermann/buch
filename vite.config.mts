// oxlint-disable max-lines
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

import { type UserConfig, defineConfig } from 'vite-plus';
import process from 'node:process';
import stylistic from '@stylistic/eslint-plugin';

// selbst-signiertes Zertifikat
process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

// https://viteplus.dev/config
// oxlint-disable-next-line import/no-default-export
export default defineConfig<UserConfig>({
    // ---------------------------------------------------------------------------------------------
    // o x f m t
    // ---------------------------------------------------------------------------------------------
    // https://oxc.rs/docs/guide/usage/formatter/config.html
    // https://oxc.rs/docs/guide/usage/formatter/config-file-reference.html
    fmt: {
        singleQuote: true,
        trailingComma: 'all',
        overrides: [
            {
                files: ['*.toml', '*.yml', '*.yaml'],
                options: {
                    singleQuote: false,
                },
            },
        ],
        ignorePatterns: [
            '*.md',
            'src/config/resources/postgresql/*.sql',
            'src/config/resources/tls/*.crt',
            'src/config/resources/tls/*.pem',
            'favicon.ico',
            'extras/doc/html/*',
        ],

        // von .editorconfig übernommen:
        // end_of_line -> endOfLine
        // indent_style -> useTabs
        // indent_size -> tabWidth
        // max_line_length -> printWidth
        // insert_final_newline -> insertFinalNewline

        // default:
        // sortPackageJson: true,
        // printWidth: 100,
    },

    // ---------------------------------------------------------------------------------------------
    // o x l i n t
    // ---------------------------------------------------------------------------------------------
    // https://oxc.rs/docs/guide/usage/linter/config-file-reference
    lint: {
        // https://oxc.rs/docs/guide/usage/linter/plugins.html#supported-plugins
        // default: eslint, typescript, unicorn, oxc
        plugins: ['import', 'node', 'promise'],

        // https://oxc.rs/docs/guide/usage/linter/js-plugins
        jsPlugins: ['@stylistic/eslint-plugin'],

        // https://oxc.rs/docs/guide/usage/linter/cli#allowing-denying-multiple-lints
        // https://oxc.rs/docs/guide/usage/linter/config-file-reference.html#categories
        categories: {
            correctness: 'error',
            suspicious: 'error',
            pedantic: 'error',
            perf: 'error',
            style: 'error',
            restriction: 'error',
        },

        // https://oxc.rs/docs/guide/usage/linter/config-file-reference.html#env
        env: {
            es2026: true,
            node: true,
        },

        ignorePatterns: ['drizzle.config.ts', 'test/lasttest/script.ts', 'extras/doc/api/*.js'],

        // https://oxc.rs/docs/guide/usage/linter/config-file-reference.html#options
        options: {
            denyWarnings: true,
            reportUnusedDisableDirectives: 'error',
            // erfordert das Package oxlint-tsgolint
            typeAware: true,
            // erfordert das Package oxlint-tsgolint
            typeCheck: true,
        },

        // https://oxc.rs/docs/guide/usage/linter/config-file-reference.html#settings
        settings: {
            // https://oxc.rs/docs/guide/usage/linter/config-file-reference.html#settings-vitest
            // https://github.com/vitest-dev/eslint-plugin-vitest
            vitest: {
                typecheck: true,
            },
        },

        // https://oxc.rs/docs/guide/usage/linter/rules.html
        rules: {
            // https://github.com/typescript-eslint/typescript-eslint/tree/main/packages/eslint-plugin#supported-rules
            // https://github.com/typescript-eslint/typescript-eslint/tree/main/packages/eslint-plugin/docs/rules
            // https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/src/configs/recommended-type-checked.ts
            // https://github.com/typescript-eslint/typescript-eslint/blob/main/packages/eslint-plugin/src/configs/stylistic-type-checked.ts
            'typescript/array-type': ['error', { default: 'array' }],
            'typescript/consistent-type-definitions': ['error', 'type'],
            'typescript/consistent-type-exports': 'error',
            'typescript/consistent-type-imports': 'error',
            'typescript/default-param-last': 'error',
            'typescript/dot-notation': 'error',
            'typescript/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
            'typescript/no-base-to-string': [
                'error',
                {
                    ignoredTypeNames: ['RegExp', 'boolean'],
                },
            ],
            'typescript/no-confusing-void-expression': [
                'error',
                {
                    ignoreArrowShorthand: true,
                },
            ],
            'typescript/no-dupe-class-members': 'error',
            'typescript/no-empty-function': [
                'error',
                {
                    allow: ['arrowFunctions'],
                },
            ],
            'typescript/no-explicit-any': 'off',
            'typescript/no-floating-promises': [
                'error',
                {
                    ignoreIIFE: true,
                },
            ],
            'typescript/no-loop-func': 'error',
            'typescript/no-shadow': 'error',
            'typescript/no-unnecessary-condition': 'error',
            'typescript/no-unnecessary-qualifier': 'error',
            'typescript/no-unnecessary-type-conversion': 'error',
            'typescript/no-unnecessary-type-parameters': 'error',
            'typescript/no-unsafe-member-access': 'off',
            'typescript/no-unused-vars': [
                'off',
                {
                    ignoreRestSiblings: true,
                },
            ],
            'typescript/no-use-before-define': [
                'error',
                {
                    functions: false,
                    classes: false,
                    typedefs: false,
                },
            ],
            'typescript/no-useless-empty-export': 'error',
            'typescript/non-nullable-type-assertion-style': 'error',
            'typescript/prefer-enum-initializers': 'error',
            'typescript/prefer-find': 'error',
            'typescript/prefer-includes': 'error',
            'typescript/prefer-nullish-coalescing': 'error',
            'typescript/prefer-optional-chain': 'error',
            'typescript/prefer-readonly': 'error',
            'typescript/prefer-readonly-parameter-types': 'error',
            'typescript/prefer-regexp-exec': 'error',
            'typescript/require-await': 'error',
            'typescript/restrict-template-expressions': [
                'error',
                {
                    allowNumber: true,
                    allowBoolean: true,
                    allowNullish: true,
                },
            ],
            'typescript/strict-boolean-expressions': 'error',
            'typescript/strict-void-return': 'error',
            'typescript/switch-exhaustiveness-check': [
                'error',
                {
                    considerDefaultExhaustiveForUnions: true,
                    requireDefaultForNonUnion: true,
                },
            ],
            // 'typescript/naming-convention': [
            //     'error',
            //     {
            //         selector: 'default',
            //         format: ['camelCase'],
            //     },
            //     {
            //         selector: 'variable',
            //         format: ['camelCase', 'UPPER_CASE'],
            //     },
            //     {
            //         selector: 'parameter',
            //         format: ['camelCase'],
            //         leadingUnderscore: 'allow',
            //     },
            //     {
            //         selector: 'classProperty',
            //         modifiers: ['static', 'readonly'],
            //         format: ['UPPER_CASE'],
            //         leadingUnderscore: 'allowDouble',
            //     },
            //     {
            //         selector: 'objectLiteralProperty',
            //         format: ['camelCase'],
            //         leadingUnderscore: 'allow',
            //     },
            //     {
            //         selector: 'typeLike',
            //         format: ['PascalCase'],
            //     },
            // ],

            'import/consistent-type-specifier-style': ['error', 'prefer-inline'],
            // https://typescript-eslint.io/troubleshooting/typed-linting/performance#eslint-plugin-import
            'import/default': 'off',
            'import/extensions': 'off',
            'import/exports-last': 'off',
            'import/first': 'error',
            'import/group-exports': 'off',
            // https://typescript-eslint.io/troubleshooting/typed-linting/performance#eslint-plugin-import
            'import/named': 'off',
            // https://typescript-eslint.io/troubleshooting/typed-linting/performance#eslint-plugin-import
            'import/namespace': 'off',
            // 'import/newline-after-import': ['error', { exactCount: true }],
            'import/no-absolute-path': 'error',
            'import/no-commonjs': 'error',
            'import/no-default-export': 'error',
            'import/no-dynamic-require': 'error',
            'import/no-empty-named-blocks': 'error',
            'import/no-mutable-exports': 'error',
            // https://typescript-eslint.io/troubleshooting/typed-linting/performance#eslint-plugin-import
            'import/no-named-as-default-member': 'off',
            'import/no-named-default': 'error',
            'import/no-named-export': 'off',
            'import/no-namespace': 'error',
            'import/no-self-import': 'error',
            'import/no-unassigned-import': 'error',
            'import/no-relative-parent-imports': 'off',
            'import/prefer-default-export': 'off',

            'node/exports-style': 'error',
            'node/global-require': 'error',
            'node/handle-callback-err': 'error',
            'node/no-mixed-requires': 'error',
            'node/no-new-require': 'error',
            'node/no-path-concat': 'error',
            'node/no-process-env': 'error',
            'node/no-sync': 'error',
            'node/no-top-level-await': 'off',

            // https://github.com/sindresorhus/eslint-plugin-unicorn/blob/main/configs/recommended.js
            'unicorn/catch-error-name': [
                'error',
                {
                    name: 'err',
                },
            ],
            'unicorn/custom-error-definition': 'error',
            'unicorn/explicit-timer-delay': 'error',
            'unicorn/filename-case': 'off',
            'unicorn/max-nested-calls': 'error',
            'unicorn/no-array-for-each': 'off',
            'unicorn/no-confusing-array-with': 'error',
            'unicorn/no-process-exit': 'off',
            'unicorn/prefer-array-flat-map': 'error',
            'unicorn/prefer-string-replace-all': 'error',

            'promise/no-multiple-resolved': 'error',
            'promise/prefer-catch': 'error',

            // https://eslint.org/docs/rules
            // https://eslint.org/docs/rules/arrow-body-style
            'arrow-body-style': ['error', 'as-needed', { requireReturnForObjectLiteral: true }],
            'block-scoped-var': 'error',
            'capitalized-comments': 'off',
            // https://eslint.org/docs/rules/curly
            curly: ['error', 'all'],
            'default-case-last': 'error',
            'default-param-last': 'error',
            eqeqeq: 'error',
            'func-name-matching': 'error',
            'func-names': ['error', 'never'],
            'func-style': 'error',
            'grouped-accessor-pairs': 'error',
            // Variable "c" fuer Typ "Context" in Hono
            'id-length': ['error', { exceptionPatterns: ['c', 'i', 'T', '_'] }],
            'init-declarations': 'off',
            'logical-assignment-operators': 'error',
            'max-classes-per-file': 'error',
            'max-depth': 'error',
            'max-lines': 'error',
            'max-lines-per-function': [
                'error',
                {
                    max: 60,
                },
            ],
            'max-nested-callbacks': [
                'error',
                {
                    max: 4,
                },
            ],
            'max-params': 'error',
            'max-statements': [
                'error',
                {
                    max: 25,
                },
            ],
            'no-alert': 'error',
            'no-array-constructor': 'error',
            'no-bitwise': 'error',
            'no-console': 'off',
            'no-constructor-return': 'error',
            'no-continue': 'error',
            'no-duplicate-imports': 'error',
            'no-else-return': 'error',
            'no-empty-function': 'error',
            'no-eq-null': 'error',
            'no-eval': 'error',
            'no-extend-native': 'error',
            'no-extra-bind': 'error',
            'no-extra-label': 'error',
            'no-implicit-coercion': 'error',
            'no-implied-eval': 'error',
            'no-inline-comments': 'off',
            'no-label-var': 'error',
            'no-labels': 'error',
            'no-lone-blocks': 'error',
            'no-lonely-if': 'error',
            'no-loop-func': 'error',
            'no-magic-numbers': [
                'error',
                {
                    ignoreReadonlyClassProperties: true,
                    ignoreArrayIndexes: true,
                    enforceConst: true,
                    ignore: [0, 1, -1, 200, 201, 204, 304, 401, 403, 404, 406, 412, 422, 428, 500],
                },
            ],
            'no-multi-assign': 'error',
            'no-negated-condition': 'error',
            'no-nested-ternary': 'error',
            'no-new': 'error',
            'no-new-func': 'error',
            'no-new-wrappers': 'error',
            'no-nodejs-modules': 'off',
            'no-object-constructor': 'error',
            'no-param-reassign': 'error',
            'no-plusplus': 'off',
            'no-promise-executor-return': 'error',
            'no-proto': 'error',
            'no-redeclare': 'off',
            'no-restricted-imports': 'error',
            'no-restricted-properties': 'error',
            'no-return-assign': 'error',
            'no-script-url': 'error',
            'no-self-compare': 'error',
            'no-sequences': 'error',
            'no-shadow': 'error',
            'no-template-curly-in-string': 'error',
            'no-ternary': 'off',
            'no-throw-literal': 'error',
            // https://github.com/sindresorhus/eslint-plugin-unicorn/blob/HEAD/docs/rules/no-typeof-undefined.md
            // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof
            // https://github.com/SonarSource/SonarJS/blob/master/packages/analysis/src/jsts/rules/README.md S7741
            // https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-undefined.html
            'no-undefined': 'off',
            'no-underscore-dangle': 'error',
            'no-unmodified-loop-condition': 'error',
            'no-unneeded-ternary': 'error',
            'no-unreachable-loop': 'error',
            'no-unused-vars': 'error',
            'no-use-before-define': [
                'error',
                {
                    functions: false,
                    classes: false,
                },
            ],
            'no-useless-call': 'error',
            'no-useless-computed-key': 'error',
            'no-useless-concat': 'error',
            'no-useless-constructor': 'error',
            'no-useless-return': 'error',
            'no-void': 'error',
            'no-warning-comments': 'off',
            'object-shorthand': 'error',
            'one-var': ['error', 'never'],
            'operator-assignment': 'error',
            'prefer-exponentiation-operator': 'error',
            'prefer-number-coercion': 'error',
            'prefer-numeric-literals': 'error',
            'prefer-object-has-own': 'error',
            'prefer-object-spread': 'error',
            'prefer-promise-reject-errors': 'error',
            'prefer-rest-params': 'error',
            'prefer-template': 'error',
            'preserve-caught-error': 'error',
            radix: 'error',
            'require-unicode-regexp': 'error',
            'sort-keys': 'off',
            'symbol-description': 'error',
            yoda: ['error', 'never'],

            ...stylistic.configs.recommended.rules,
            '@stylistic/arrow-parens': ['error', 'always'],
            '@stylistic/brace-style': ['error', '1tbs'],
            '@stylistic/comma-dangle': 'off',
            '@stylistic/curly-newline': 'error',
            '@stylistic/indent': 'off',
            '@stylistic/indent-binary-ops': 'off',
            '@stylistic/list-style': 'off',
            '@stylistic/member-delimiter-style': [
                'error',
                {
                    multiline: { delimiter: 'semi' },
                },
            ],
            '@stylistic/multiline-comment-style': ['error', 'separate-lines'],
            '@stylistic/operator-linebreak': 'off',
            '@stylistic/quote-props': ['error', 'as-needed'],
            '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
            '@stylistic/semi': ['error', 'always'],
        },

        overrides: [
            {
                files: ['src/*/service/**/*.test.mts', 'test/integration/*/*.test.mts'],

                plugins: ['vitest', 'import'],
                rules: {
                    'vitest/consistent-test-it': ['error', { withinDescribe: 'test' }],
                    'vitest/max-expects': 'off',
                    'vitest/no-conditional-in-test': 'off',
                    'vitest/no-hooks': ['error', { allow: ['beforeAll', 'beforeEach'] }],
                    'vitest/no-importing-vitest-globals': 'off',
                    'vitest/prefer-called-times': 'off',
                    'vitest/prefer-expect-assertions': [
                        'error',
                        {
                            onlyFunctionsWithExpectInLoop: true,
                        },
                    ],
                    'vitest/prefer-lowercase-title': 'off',
                    'vitest/prefer-to-be-falsy': 'off',
                    'vitest/prefer-to-be-truthy': 'off',
                    'vitest/require-test-timeout': 'off',
                    'vitest/warn-todo': 'off',
                },
            },
        ],
    },

    // ---------------------------------------------------------------------------------------------
    // t e s t
    // ---------------------------------------------------------------------------------------------
    // https://vitest.dev/config
    test: {
        projects: [
            {
                test: {
                    // https://vitest.dev/config/name.html
                    name: 'unit',

                    // https://vitest.dev/config/include.html
                    include: ['src/*/service/*.test.mts'],

                    // https://vitest.dev/config/bail.html
                    bail: 1,

                    // https://vitest.dev/config/testtimeout.html
                    testTimeout: 1_000,

                    // https://vitest.dev/config/globals.html
                    // globals: false,

                    // https://vitest.dev/config/environment.html
                    // environment: 'node',

                    // https://vitest.dev/config/maxconcurrency.html
                    // maxConcurrency: 5,
                },
            },
            {
                test: {
                    name: 'integration',
                    include: ['test/integration/*.test.mts', 'test/integration/*/*.test.mts'],

                    // https://vitest.dev/config/globalsetup.html
                    globalSetup: './test/integration/setup.global.mts',

                    testTimeout: 2_000,
                },
            },
        ],

        // https://vitest.dev/config/ui.html
        ui: true,
        // IPv4 mit Port 3001 statt 51204
        // https://vitest.dev/config/api.html
        // Kommando "netsh interface ipv4 show excludedportrange protocol=tcp"
        // -> u.a. WSL2, Docker Desktop, Windows Netzwerk-Stack
        api: 3001,

        // https://vitest.dev/config/bail.html
        bail: 1,

        // https://vitest.dev/config/pool.html
        pool: 'threads',

        // https://vitest.dev/guide/coverage.html
        coverage: {
            // https://vitest.dev/guide/coverage.html#istanbul-provider
            // vitest run --coverage
            provider: 'istanbul',
            include: ['src/**/*.mts'],
            exclude: [
                'src/*.mts',
                'src/buch/router/*.mts',
                'src/buch/graphql/*.mts',
                'src/admin/*.mts',
                'src/config/{prisma-client,keycloak,cors}.mts',
                'src/config/dev/*.mts',
                'src/logger/{banner,request-logger,response-time}.mts',
                'src/monitoring/*.mts',
                'src/security/*.mts',
                'src/generated/**/*.mts',
            ],
            reporter: ['html'],
        },

        // https://vitest.dev/config/slowtestthreshold.html
        // slowTestThreshold: 300,
    },
});
