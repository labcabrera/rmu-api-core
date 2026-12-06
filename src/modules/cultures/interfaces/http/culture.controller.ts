import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiNoContentResponse } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { CultureDto, CulturePageDto } from './dto/culture.dto.js';
import { CreateCultureDto } from './dto/create-culture.dto.js';
import { GetCultureQuery } from '../../application/cqrs/queries/get-culture.query.js';
import { GetCulturesQuery } from '../../application/cqrs/queries/get-cultures.query.js';
import { UpdateCultureDto } from './dto/update-culture.dto.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { PagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { CreateCultureCommand } from '../../application/cqrs/commands/create-culture.command.js';
import { UpdateCultureCommand } from '../../application/cqrs/commands/update-culture.command.js';
import { DeleteCultureCommand } from '../../application/cqrs/commands/delete-culture.command.js';
import { AddCultureSkillRankDto } from './dto/add-culture-skill-rank.dto.js';
import { AddCultureSkillRankCommand } from '../../application/cqrs/commands/add-culture-skill-rank.command.js';
import { DeleteCultureSkillRankCommand } from '../../application/cqrs/commands/delete-culture-skill-rank.command.js';
import type { CultureView } from '../../application/read-models/culture-view.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/cultures')
@ApiTags('Cultures')
export class CultureController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the culture' })
  @ApiOperation({
    operationId: 'findCultureById',
    description: 'Returns one culture. A public one is read by every signed-in user, a private one by its owner and by administrators.',
    summary: 'Find culture by id',
  })
  @ApiOkResponse({ type: CultureDto, description: 'The culture' })
  @ApiErrors({ 404: 'Culture not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetCultureQuery(id, userId, roles);
    const view = await this.queryBus.execute<GetCultureQuery, CultureView>(query);
    return CultureDto.fromView(view);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findCultures',
    description: 'Returns a page of the cultures the user reads. `q` is an RSQL expression, and `page` and `size` select the page.',
    summary: 'Find cultures by RSQL',
  })
  @ApiOkResponse({ type: CulturePageDto, description: 'The page of cultures asked for' })
  @ApiErrors({ 400: 'Invalid RSQL query' })
  async find(@Query() dto: PagedQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetCulturesQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetCulturesQuery, Page<CultureView>>(query);
    const mapped = page.content.map(view => CultureDto.fromView(view));
    return new Page<CultureDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiOperation({
    operationId: 'createCulture',
    description: 'Creates a culture owned by the user. Only an administrator creates a system one.',
    summary: 'Create a new culture',
  })
  @ApiCreated(CultureDto, 'The culture created')
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CREATE, 409: 'Conflict, culture already exists' })
  async create(@Body() createCultureDto: CreateCultureDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = CreateCultureDto.toCommand(createCultureDto, userId, roles);
    const view = await this.commandBus.execute<CreateCultureCommand, CultureView>(command);
    return CultureDto.fromView(view);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the culture' })
  @ApiOperation({
    operationId: 'updateCulture',
    description:
      'Changes a culture. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Update culture by id',
  })
  @ApiOkResponse({ type: CultureDto, description: 'The culture after the change' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 404: 'Culture not found' })
  async updateSettings(@Param('id') id: string, @Body() dto: UpdateCultureDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = UpdateCultureDto.toCommand(id, dto, userId, roles);
    const view = await this.commandBus.execute<UpdateCultureCommand, CultureView>(command);
    return CultureDto.fromView(view);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The culture is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the culture' })
  @ApiOperation({
    operationId: 'deleteCulture',
    description: 'Deletes a culture. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Delete culture by id',
  })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Culture not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteCultureCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }

  @Post(':id/skill-ranks')
  @HttpCode(200)
  @ApiParam({ name: 'id', description: 'Identifier of the culture' })
  @ApiOperation({
    operationId: 'addCultureSkillRank',
    description:
      'Adds an entry at the end of the skill ranks of the culture and returns the culture. It may be done by who changes the culture.',
    summary: 'Append a ranks entry to the culture',
  })
  @ApiOkResponse({ type: CultureDto, description: 'The culture with the entry added' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 404: 'Culture not found' })
  async addSkillRank(@Param('id') id: string, @Body() dto: AddCultureSkillRankDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = AddCultureSkillRankDto.toCommand(id, dto, userId, roles);
    const view = await this.commandBus.execute<AddCultureSkillRankCommand, CultureView>(command);
    return CultureDto.fromView(view);
  }

  @Delete(':id/skill-ranks/:index')
  @HttpCode(200)
  @ApiParam({ name: 'id', description: 'Identifier of the culture' })
  @ApiOperation({
    operationId: 'deleteCultureSkillRank',
    description:
      'Removes the entry at a position of the skill ranks of the culture and returns the culture. It may be done by who changes the culture.',
    summary: 'Delete the culture ranks entry at a position',
  })
  @ApiParam({ name: 'index', description: 'Zero-based position of the entry in skillRanks', type: Number })
  @ApiOkResponse({ type: CultureDto, description: 'The culture without the entry' })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Culture or entry not found' })
  async deleteSkillRank(@Param('id') id: string, @Param('index', ParseIntPipe) index: number, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteCultureSkillRankCommand(id, index, userId, roles);
    const view = await this.commandBus.execute<DeleteCultureSkillRankCommand, CultureView>(command);
    return CultureDto.fromView(view);
  }
}
