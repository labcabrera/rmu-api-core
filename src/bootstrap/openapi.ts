import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import type { Request, Response } from 'express';

/** What the API is for and how it behaves, as the first thing a reader of the contract sees (Markdown). */
const DESCRIPTION = `
The Core API serves the catalogs and rule tables that every RMU Engine application shares. RMU Engine is an online
assistant for the Rolemaster Unified role-playing game: a fan project, not affiliated with Iron Crown Enterprises.

## What it offers

- **Realms**: the game worlds. A realm belongs to a user, who can share it with friends, and its races and
  enumerations follow its access.
- **Character options**: races, cultures, professions, skills and their categories, traits, fighting styles, and
  the enumerations other entities refer to.
- **Rule tables and calculations**: maneuvers and their modifiers, resistance rolls, armor types, character sizes,
  and the healing, poison and psychology tables.

Users create and maintain their own entries. The entries that come from the rulebooks are marked as \`system\` and
only administrators change them. The numbers of the rulebook tables are not part of the service: they are loaded
into each installation, and their endpoints answer 404 until then.

## Access

Every operation needs an access token of the RMU realm of Keycloak. Permissions come from
the groups of the token: \`rmu-user\` creates entities and changes its own, \`rmu-admin\` changes everything, and
\`rmu-core-law\` reads the rule tables of the rulebook. A \`public\` entity is read by everyone, a \`private\` one by
its owner.

## Conventions

- **Search**: collections take \`q\`, an RSQL expression (\`==\`, \`!=\`, \`<\`, \`<=\`, \`>\`, \`>=\`, \`=in=\`, \`=out=\`,
  \`=re=\` for a case-insensitive contains; \`;\` is and, \`,\` is or).
- **Paging**: \`page\` and \`size\`, up to 100 items, or 1000 in the catalogs that clients load whole.
- **Errors**: \`{ statusCode, error, code, message, timestamp, path }\`. \`code\` is stable and meant for clients.
- **Concurrent changes**: stored entities carry a \`version\`. A \`PATCH\` may send the one it read, and gets 409
  \`version-conflict\` when the entity has changed since.
- **Request limit**: requests are limited per client address, and answer 429 with \`Retry-After\` beyond the limit.
`.trim();

/** The tags of the operations, each with the resource it groups. */
const TAGS: Record<string, string> = {
  Realms: 'Game worlds, their owners and who they are shared with.',
  Races: 'Races of a realm, with their statistics and traits.',
  Cultures: 'Cultures a character grows up in.',
  Professions: 'Professions and their skill costs.',
  Skills: 'Skills a character develops.',
  'Skill Categories': 'Categories that group the skills.',
  'Skill difficulties': 'Example difficulties of the maneuvers of each skill.',
  Traits: 'Talents and flaws.',
  'Fighting styles': 'Fighting styles and their abilities.',
  Enumerations: 'Lists of values other entities refer to, global or of a realm.',
  'Enumeration categories': 'The kinds of enumeration that exist.',
  'Effect Types': 'Types of effect an actor can be under.',
  'Armor Types': 'Armor types and their penalties.',
  'Character Sizes': 'Size categories and what they change.',
  Maneuvers: 'Resolution of maneuvers.',
  'Maneuver modifiers': 'Modifiers that apply to maneuvers.',
  'Resistance rolls': 'Resolution of resistance rolls.',
  'Healing tables': 'Healing and treatment tables.',
  'Poison tables': 'Poison tables.',
  'Psychology tables': 'Fear and morale tables.',
};

/** Identifier of the contract: the name of its file under docs/apis/provided. */
export const OPENAPI_ID = 'rmu-api-core-v1';

/**
 * The OpenAPI document of the API, from its controllers and DTOs. The Swagger UI serves it and `pnpm openapi:export`
 * writes it to docs/apis/provided, so both come from here. It takes the Keycloak address as an argument because the
 * export reads the modules without starting them, and has no ConfigService.
 */
export function buildOpenApiDocument(app: INestApplication, iam: { uri: string; realm: string }): OpenAPIObject {
  const oidcUri = `${iam.uri}/realms/${iam.realm}/protocol/openid-connect`;
  const openApiConfig = new DocumentBuilder()
    .setTitle('RMU Core API')
    .setDescription(DESCRIPTION)
    .setOpenAPIVersion('3.1.0')
    // Version of the contract, not of the service: it changes when the published contract does.
    .setVersion('1.0.0')
    .setLicense('GPL-3.0', 'https://www.gnu.org/licenses/gpl-3.0.html')
    .addExtension('x-api-id', OPENAPI_ID, 'info')
    .addExtension('x-audience', 'internal', 'info')
    .addExtension('x-owner-team', 'rmu-engine', 'info')
    .addExtension('x-lifecycle', 'beta', 'info')
    .setExternalDoc('Project documentation', 'https://github.com/labcabrera/rmu-api-core/tree/master/docs')
    .addOAuth2(
      {
        type: 'oauth2',
        flows: {
          authorizationCode: {
            authorizationUrl: `${oidcUri}/auth`,
            tokenUrl: `${oidcUri}/token`,
            scopes: {
              read: 'Read',
              write: 'Write',
            },
          },
        },
      },
      'oauth2',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build();
  // Every tag the controllers use, with what its resource is.
  openApiConfig.tags = Object.entries(TAGS).map(([name, description]) => ({ name, description }));
  const document = SwaggerModule.createDocument(app, openApiConfig);
  // DocumentBuilder.setContact() always writes an email: the contact has none.
  document.info.contact = { name: 'RMU Engine (Luis Cabrera)', url: 'https://github.com/labcabrera/rmu-api-core/issues' };
  // Every operation needs a token. The health check, which is public, is not part of the contract.
  for (const methods of Object.values(document.paths)) {
    for (const operation of Object.values(methods as Record<string, unknown>)) {
      if (operation && typeof operation === 'object' && 'responses' in operation) {
        (operation as { security?: Record<string, string[]>[] }).security = [{ oauth2: [], 'access-token': [] }];
      }
    }
  }
  moveParameterExamples(document);
  return document;
}

/**
 * The examples of a query DTO belong to the schema of its parameter, as a list (OpenAPI 3.1, where `example` is
 * deprecated in a schema). @nestjs/swagger writes that list on the parameter itself, where only a map is valid, and
 * the `example` of @ApiQuery inside the schema.
 */
function moveParameterExamples(document: OpenAPIObject) {
  type Parameter = { examples?: unknown; schema?: { example?: unknown; examples?: unknown[] } };
  for (const methods of Object.values(document.paths)) {
    for (const operation of Object.values(methods as Record<string, { parameters?: Parameter[] }>)) {
      for (const parameter of operation?.parameters ?? []) {
        if (!parameter.schema) continue;
        if (Array.isArray(parameter.examples)) {
          parameter.schema.examples = parameter.examples;
          delete parameter.examples;
        }
        if (parameter.schema.example !== undefined) {
          parameter.schema.examples = [parameter.schema.example];
          delete parameter.schema.example;
        }
      }
    }
  }
}

export function configureOpenApi(app: INestApplication) {
  const config = app.get(ConfigService);
  const document = buildOpenApiDocument(app, {
    uri: config.get<string>('RMU_IAM_URI')!,
    realm: config.get<string>('RMU_IAM_REALM')!,
  });
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: {
      urls: [
        {
          url: '/api-spec',
          name: 'OpenAPI Specification',
        },
      ],
    },
  });
  app.use('/api-spec', (_req: Request, res: Response) => {
    res.json(document);
  });
}
