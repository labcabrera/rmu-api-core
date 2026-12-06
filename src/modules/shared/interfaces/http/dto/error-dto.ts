import { ApiProperty } from '@nestjs/swagger';

export class ErrorDto {
  @ApiProperty({ description: 'HTTP status code', examples: [404] })
  statusCode: number;

  @ApiProperty({ description: 'Error class', examples: ['NotFoundError'] })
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

  @ApiProperty({ description: 'Timestamp', examples: ['2023-01-01T00:00:00Z'] })
  timestamp: string;

  @ApiProperty({ description: 'Request path', examples: ['/v1/races/1'] })
  path: string;
}
