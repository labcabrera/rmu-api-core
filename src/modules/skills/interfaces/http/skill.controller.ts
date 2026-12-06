import { Controller, Get, Param, Query, UseGuards, Post, Body, Patch, HttpCode, Delete } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags, ApiNoContentResponse, ApiParam } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { SkillDto, SkillPageDto } from './dto/skill.dto.js';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateSkillDto } from './dto/create-skill.dto.js';
import { CatalogPagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { GetSkillQuery } from '../../application/cqrs/queries/get-skill.query.js';
import { GetSkillsQuery } from '../../application/cqrs/queries/get-skills.query.js';
import { Page } from '../../../shared/application/pagination/page.js';
import type { SkillView } from '../../application/read-models/skill-view.js';
import { UpdateSkillDto } from './dto/update-skill.dto.js';
import { DeleteSkillCommand } from '../../application/cqrs/commands/delete-skill.command.js';
import { UpdateSkillCommand } from '../../application/cqrs/commands/update-skill.command.js';
import { CreateSkillCommand } from '../../application/cqrs/commands/create-skill.command.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/skills')
@ApiTags('Skills')
export class SkillController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the skill' })
  @ApiOperation({ operationId: 'findSkillById', description: 'Returns one skill.', summary: 'Find skill by id' })
  @ApiOkResponse({ type: SkillDto, description: 'The skill' })
  @ApiErrors({ 404: 'Skill not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetSkillQuery(id, userId, roles);
    const entity = await this.queryBus.execute<GetSkillQuery, SkillView>(query);
    return SkillDto.fromView(entity);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findSkills',
    description: 'Returns a page of skills. `q` is an RSQL expression, and `page` and `size` select the page.',
    summary: 'Find skills by RSQL',
  })
  @ApiOkResponse({ type: SkillPageDto, description: 'The page of skills asked for' })
  @ApiErrors({ 400: 'Invalid RSQL query' })
  async find(@Query() dto: CatalogPagedQueryDto, @CurrentUser() user: AuthenticatedUser): Promise<SkillPageDto> {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetSkillsQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetSkillsQuery, Page<SkillView>>(query);
    const mapped = page.content.map(view => SkillDto.fromView(view));
    return new Page<SkillDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @HttpCode(201)
  @ApiBody({ type: CreateSkillDto })
  @ApiOperation({
    operationId: 'createSkill',
    description: 'Creates a skill. The identifier is part of the request and must not exist yet.',
    summary: 'Create skill',
  })
  @ApiCreated(SkillDto, 'The skill created')
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CREATE, 409: 'Conflict, skill already exists' })
  async create(@Body() createSkillDto: CreateSkillDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = CreateSkillDto.toCommand(createSkillDto, userId, roles);
    const entity = await this.commandBus.execute<CreateSkillCommand, SkillView>(command);
    return SkillDto.fromView(entity);
  }

  @Patch(':id')
  @ApiBody({ type: UpdateSkillDto })
  @ApiParam({ name: 'id', description: 'Identifier of the skill' })
  @ApiOperation({
    operationId: 'updateSkill',
    description:
      'Changes a skill. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Update skill',
  })
  @ApiOkResponse({ type: SkillDto, description: 'The skill after the change' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 404: 'Skill not found' })
  async update(@Param('id') id: string, @Body() dto: UpdateSkillDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = UpdateSkillDto.toCommand(id, dto, userId, roles);
    const entity = await this.commandBus.execute<UpdateSkillCommand, SkillView>(command);
    return SkillDto.fromView(entity);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The skill is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the skill' })
  @ApiOperation({
    operationId: 'deleteSkill',
    description: 'Deletes a skill. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Delete skill',
  })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Skill not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteSkillCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }
}
