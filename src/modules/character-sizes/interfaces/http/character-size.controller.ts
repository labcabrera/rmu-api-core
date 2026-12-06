import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { CharacterSizeDto } from './dto/character-size.dto.js';
import { NotFoundError } from '../../../shared/domain/errors/errors.js';
import { CHARACTER_SIZE_REPOSITORY, type CharacterSizeRepository } from '../../application/ports/character-size-repository.port.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/character-sizes')
@ApiTags('Character Sizes')
export class CharacterSizeController {
  constructor(@Inject(CHARACTER_SIZE_REPOSITORY) private readonly characterSizeRepository: CharacterSizeRepository) {}

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the size category' })
  @ApiOperation({
    operationId: 'findCharacterSizeById',
    description: 'Returns one size category. The size categories are fixed and are not stored.',
    summary: 'Find character size by id',
  })
  @ApiOkResponse({ type: CharacterSizeDto, description: 'The size category' })
  findById(@Param('id') id: string) {
    const entity = this.characterSizeRepository.findById(id);
    if (!entity) {
      throw new NotFoundError('CharacterSize', id);
    }
    return CharacterSizeDto.fromEntity(entity);
  }

  @Get('')
  @ApiOkResponse({ type: [CharacterSizeDto], description: 'Every size category' })
  @ApiOperation({
    operationId: 'findCharacterSizes',
    description: 'Returns every size category. The size categories are fixed and are not stored.',
    summary: 'Find all character sizes',
  })
  find() {
    const entities = this.characterSizeRepository.find();
    return entities.map(e => CharacterSizeDto.fromEntity(e));
  }
}
