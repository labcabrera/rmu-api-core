import { ApiProperty, ApiSchema } from '@nestjs/swagger';

@ApiSchema({ description: 'Body of every error response.' })
export class ErrorDto {
  @ApiProperty({ description: 'HTTP status code', examples: [404] })
  statusCode: number;

  @ApiProperty({ description: 'Name of the kind of error', examples: ['NotFoundError'] })
  error: string;

  @ApiProperty({
    description:
      'Stable error code for clients: not-found, forbidden, validation, bad-request, conflict, version-conflict, duplicate-key...',
    examples: ['not-found'],
  })
  code: string;

  @ApiProperty({
    description: 'Error message; a list of messages for request validation errors',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    examples: ['Race 1 not found'],
  })
  message: string | string[];

  @ApiProperty({ description: 'When the error happened, as an ISO 8601 date and time', examples: ['2023-01-01T00:00:00Z'] })
  timestamp: string;

  @ApiProperty({ description: 'Path of the request, without the query string', examples: ['/v1/races/1'] })
  path: string;
}
