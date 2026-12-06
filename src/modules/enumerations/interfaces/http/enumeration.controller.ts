import { ENUMERATION_GUARD, type EnumerationGuardPort } from '../../application/ports/enumeration-guard.port.js';
import { Controller, Get, Param, Query, UseGuards, Post, Body, Delete, HttpCode, Patch, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags, ApiNoContentResponse, ApiParam } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { EnumerationDto, EnumerationPageDto } from './dto/enumeration.dto.js';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateEnumerationDto } from './dto/create-enumeration.dto.js';
import { CatalogPagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { GetEnumerationQuery } from '../../application/cqrs/queries/get-enumeration.query.js';
import { GetEnumerationsQuery } from '../../application/cqrs/queries/get-enumerations.query.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { Enumeration } from '../../domain/aggregates/enumeration.js';
import { NotFoundError } from '../../../shared/domain/errors/errors.js';
import { DeleteEnumerationCommand } from '../../application/cqrs/commands/delete-enumeration.command.js';
import { UpdateEnumerationDto } from './dto/update-enumeration.dto.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/enumerations')
@ApiTags('Enumerations')
export class EnumerationController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    @Inject(ENUMERATION_GUARD) private readonly guard: EnumerationGuardPort,
  ) {}

  /** `access` follows the realm (spec 069): one read of the realms per response. */
  private async toDtos(entities: Enumeration[], user: AuthenticatedUser): Promise<EnumerationDto[]> {
    const levels = await this.guard.accessOf(entities, user.id, user.roles);
    return entities.map((entity, i) => EnumerationDto.fromEntity(entity, levels[i] === 'none' ? undefined : levels[i]));
  }

  private async toDto(entity: Enumeration, user: AuthenticatedUser): Promise<EnumerationDto> {
    return (await this.toDtos([entity], user))[0];
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the enumeration' })
  @ApiOperation({
    operationId: 'findEnumerationById',
    description: 'Returns one enumeration. A global one is read by every signed-in user, and one of a realm by who reads the realm.',
    summary: 'Find enumeration by id',
  })
  @ApiOkResponse({ type: EnumerationDto, description: 'The enumeration' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetEnumerationQuery(id, userId, roles);
    const entity = await this.queryBus.execute<GetEnumerationQuery, Enumeration>(query);
    if (!entity) throw new NotFoundError('Skill not found', id);
    return this.toDto(entity, user);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findEnumerations',
    description:
      'Returns a page of the enumerations the user reads. `q` is an RSQL expression, and `page` and `size` select the page. Up to 1000 items fit in a page, so a client can load a whole category.',
    summary: 'Find enumerations by RSQL',
  })
  @ApiOkResponse({ type: EnumerationPageDto, description: 'The page of enumerations asked for' })
  async find(@Query() dto: CatalogPagedQueryDto, @CurrentUser() user: AuthenticatedUser): Promise<EnumerationPageDto> {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetEnumerationsQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetEnumerationsQuery, Page<Enumeration>>(query);
    const mapped = await this.toDtos(page.content, user);
    return new Page<EnumerationDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @HttpCode(201)
  @ApiOperation({
    operationId: 'createEnumeration',
    description:
      'Creates an enumeration, global or of a realm. A global one is created only by an administrator, and one of a realm by who changes the realm.',
    summary: 'Create enumeration',
  })
  @ApiCreated(EnumerationDto, 'The enumeration created')
  @ApiErrors({
    400: 'Bad request, invalid data or unknown realm',
    403: `${FORBIDDEN_CREATE}, or no permission to change the realm`,
    409: 'Conflict, enumeration already exists',
  })
  async create(@Body() createSkillDto: CreateEnumerationDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = CreateEnumerationDto.toCommand(createSkillDto, userId, roles);
    const result = await this.commandBus.execute<CreateEnumerationDto, Enumeration>(command);
    return this.toDto(result, user);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the enumeration' })
  @ApiOperation({
    operationId: 'updateEnumeration',
    description:
      'Changes an enumeration. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. A global one is changed only by an administrator, and one of a realm by who changes the realm.',
    summary: 'Update enumeration',
  })
  @ApiOkResponse({ type: EnumerationDto, description: 'The enumeration after the change' })
  @ApiErrors({ 403: FORBIDDEN_CHANGE })
  async update(@Param('id') id: string, @Body() dto: UpdateEnumerationDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = UpdateEnumerationDto.toCommand(id, dto, userId, roles);
    const result = await this.commandBus.execute<UpdateEnumerationDto, Enumeration>(command);
    return this.toDto(result, user);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The enumeration is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the enumeration' })
  @ApiOperation({
    operationId: 'deleteEnumeration',
    description: 'Deletes an enumeration. A global one is deleted only by an administrator, and one of a realm by who changes the realm.',
    summary: 'Delete enumeration',
  })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Enumeration not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteEnumerationCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }
}
