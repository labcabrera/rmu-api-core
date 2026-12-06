import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags, ApiNoContentResponse, ApiParam } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { CreateTraitCommand } from '../../application/cqrs/commands/create-trait.command.js';
import { DeleteTraitCommand } from '../../application/cqrs/commands/delete-trait.command.js';
import { UpdateTraitCommand } from '../../application/cqrs/commands/update-trait.command.js';
import { Trait } from '../../domain/aggregates/trait.js';
import { UpdateTraitDto } from './dto/update-trait.dto.js';
import { TraitDto, TraitPageDto } from './dto/trait.dto.js';
import { CreateTraitDto } from './dto/create-trait.dto.js';
import { GetTraitsQuery } from '../../application/cqrs/queries/get-traits.query.js';
import { GetTraitQuery } from '../../application/cqrs/queries/get-trait.query.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { CatalogPagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/traits')
@ApiTags('Traits')
export class TraitController {
  constructor(
    private commandBus: CommandBus,
    private queryBus: QueryBus,
  ) {}

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the trait' })
  @ApiOperation({
    operationId: 'findTraitById',
    description: 'Returns one trait. A public one is read by every signed-in user, a private one by its owner and by administrators.',
    summary: 'Find Trait by id',
  })
  @ApiOkResponse({ type: TraitDto, description: 'The trait' })
  @ApiErrors({ 404: 'Trait not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const query = new GetTraitQuery(id, user.id, user.roles);
    const entity = await this.queryBus.execute<GetTraitQuery, Trait>(query);
    return TraitDto.fromEntity(entity);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findTraits',
    description: 'Returns a page of the traits the user reads. `q` is an RSQL expression, and `page` and `size` select the page.',
    summary: 'Find Traits by RSQL',
  })
  @ApiOkResponse({ type: TraitPageDto, description: 'The page of traits asked for' })
  @ApiErrors({ 400: 'Invalid RSQL query' })
  async find(@Query() dto: CatalogPagedQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const query = new GetTraitsQuery(dto.q, dto.page, dto.size, user.id, user.roles);
    const page = await this.queryBus.execute<GetTraitsQuery, Page<Trait>>(query);
    const mapped = page.content.map(Trait => TraitDto.fromEntity(Trait));
    return new Page<TraitDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiBody({ type: CreateTraitDto })
  @ApiOperation({
    operationId: 'createTrait',
    description: 'Creates a trait owned by the user. Only an administrator creates a system one.',
    summary: 'Create a new Trait',
  })
  @ApiCreated(TraitDto, 'The trait created')
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CREATE, 409: 'Conflict, Trait already exists' })
  async create(@Body() dto: CreateTraitDto, @CurrentUser() user: AuthenticatedUser) {
    const command = CreateTraitDto.toCommand(dto, user.id, user.roles);
    const entity = await this.commandBus.execute<CreateTraitCommand, Trait>(command);
    return TraitDto.fromEntity(entity);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the trait' })
  @ApiOperation({
    operationId: 'updateTrait',
    description:
      'Changes a trait. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Update Trait',
  })
  @ApiOkResponse({ type: TraitDto, description: 'The trait after the change' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 404: 'Trait not found' })
  async updateSettings(@Param('id') id: string, @Body() dto: UpdateTraitDto, @CurrentUser() user: AuthenticatedUser) {
    const command = UpdateTraitDto.toCommand(id, dto, user.id, user.roles);
    const entity = await this.commandBus.execute<UpdateTraitCommand, Trait>(command);
    return TraitDto.fromEntity(entity);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The trait is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the trait' })
  @ApiOperation({
    operationId: 'deleteTrait',
    description: 'Deletes a trait. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Delete Trait by id',
  })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Trait not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const command = new DeleteTraitCommand(id, undefined, user.id, user.roles);
    await this.commandBus.execute(command);
  }
}
