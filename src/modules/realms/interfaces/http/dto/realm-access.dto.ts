import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { ACCESS_LEVELS, type AccessLevel } from '../../../../shared/domain/services/entity-access.js';

@ApiSchema({ description: 'The access a user has to a realm.' })
export class RealmAccessDto {
  @ApiProperty({ description: 'Identifier of the realm' })
  realmId: string;

  @ApiProperty({ description: 'User the access is about' })
  userId: string;

  @ApiProperty({ enum: ACCESS_LEVELS, description: 'Access of the user as a non-admin, with the strategic games' })
  level: AccessLevel;
}
