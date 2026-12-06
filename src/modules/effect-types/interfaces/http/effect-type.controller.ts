import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiOkResponse, ApiOperation, ApiTags, ApiNoContentResponse, ApiParam } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { PagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { DeleteEffectTypeCommand } from '../../application/cqrs/commands/delete-effect-type.command.js';
import { GetEffectTypeQuery } from '../../application/cqrs/queries/get-effect-type.query.js';
import { GetEffectTypesQuery } from '../../application/cqrs/queries/get-effect-types.query.js';
import { EffectType } from '../../domain/aggregates/effect-type.js';
import { CreateEffectTypeDto } from './dto/create-effect-type.dto.js';
import { EffectTypeDto, EffectTypePageDto } from './dto/effect-type.dto.js';
import { UpdateEffectTypeDto } from './dto/update-effect-type.dto.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/effect-types')
@ApiTags('Effect Types')
export class EffectTypeController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the type of effect' })
  @ApiOperation({ operationId: 'findEffectTypeById', description: 'Returns one type of effect.', summary: 'Find effect type by id' })
  @ApiOkResponse({ type: EffectTypeDto, description: 'The type of effect' })
  @ApiErrors({ 404: 'Effect type not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetEffectTypeQuery(id, userId, roles);
    const entity = await this.queryBus.execute<GetEffectTypeQuery, EffectType>(query);
    return EffectTypeDto.fromEntity(entity);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findEffectTypes',
    description:
      'Returns a page of types of effect. `q` is an RSQL expression, and `page` and `size` select the page. Up to 1000 items fit in a page, so a client can load them all.',
    summary: 'Find effect types by RSQL',
  })
  @ApiOkResponse({ type: EffectTypePageDto, description: 'The page of types of effect asked for' })
  async find(@Query() dto: PagedQueryDto, @CurrentUser() user: AuthenticatedUser): Promise<EffectTypePageDto> {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetEffectTypesQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetEffectTypesQuery, Page<EffectType>>(query);
    const mapped = page.content.map(effectType => EffectTypeDto.fromEntity(effectType));
    return new Page<EffectTypeDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @HttpCode(201)
  @ApiOperation({
    operationId: 'createEffectType',
    description: 'Creates a type of effect. Only an administrator creates a system one.',
    summary: 'Create effect type',
  })
  @ApiCreated(EffectTypeDto, 'The type of effect created')
  @ApiErrors({ 403: FORBIDDEN_CREATE })
  async create(@Body() dto: CreateEffectTypeDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = CreateEffectTypeDto.toCommand(dto, userId, roles);
    const result = await this.commandBus.execute<CreateEffectTypeDto, EffectType>(command);
    return EffectTypeDto.fromEntity(result);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the type of effect' })
  @ApiOperation({
    operationId: 'updateEffectType',
    description:
      'Changes a type of effect. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Update effect type',
  })
  @ApiOkResponse({ type: EffectTypeDto, description: 'The type of effect after the change' })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Effect type not found' })
  async update(@Param('id') id: string, @Body() dto: UpdateEffectTypeDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = UpdateEffectTypeDto.toCommand(id, dto, userId, roles);
    const result = await this.commandBus.execute<UpdateEffectTypeDto, EffectType>(command);
    return EffectTypeDto.fromEntity(result);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The type of effect is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the type of effect' })
  @ApiOperation({
    operationId: 'deleteEffectType',
    description:
      'Deletes a type of effect. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Delete effect type',
  })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Effect type not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteEffectTypeCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }
}
