import { Controller, Get, Param, UseGuards, Query, Post, Body, HttpCode, Delete, Patch } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiOkResponse, ApiOperation, ApiTags, ApiNoContentResponse, ApiParam } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { ProfessionDto, ProfessionPageDto } from './dto/profession.dto.js';
import { GetProfessionQuery } from '../../application/cqrs/queries/get-profession.query.js';
import { Profession } from '../../domain/aggregates/profession.js';
import { GetProfessionsQuery } from '../../application/cqrs/queries/get-professions.query.js';
import { PagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { CreateProfessionDto } from './dto/create-profession.dto.js';
import { DeleteProfessionCommand } from '../../application/cqrs/commands/delete-profession.command.js';
import { UpdateProfessionDto } from './dto/update-profession.dto.js';
import { CreateProfessionCommand } from '../../application/cqrs/commands/create-profession.command.js';
import { UpdateProfessionCommand } from '../../application/cqrs/commands/update-profession.command.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/professions')
@ApiTags('Professions')
export class ProfessionController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @Get(':id')
  @ApiOkResponse({ type: ProfessionDto, description: 'The profession' })
  @ApiParam({ name: 'id', description: 'Identifier of the profession' })
  @ApiOperation({
    operationId: 'findProfessionById',
    description: 'Returns one profession. A public one is read by every signed-in user, a private one by its owner and by administrators.',
    summary: 'Find profession by id',
  })
  @ApiErrors({ 404: 'Realm not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetProfessionQuery(id, userId, roles);
    const profession = await this.queryBus.execute<GetProfessionQuery, Profession>(query);
    return ProfessionDto.fromEntity(profession);
  }

  @Get('')
  @ApiOkResponse({ type: ProfessionPageDto, description: 'The page of professions asked for' })
  @ApiOperation({
    operationId: 'findProfessions',
    description: 'Returns a page of the professions the user reads. `q` is an RSQL expression, and `page` and `size` select the page.',
    summary: 'Find all professions',
  })
  @ApiErrors()
  async find(@Query() dto: PagedQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetProfessionsQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetProfessionsQuery, Page<Profession>>(query);
    const mapped = page.content.map(profession => ProfessionDto.fromEntity(profession));
    return new Page<ProfessionDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiOperation({
    operationId: 'createProfession',
    description: 'Creates a profession owned by the user. Only an administrator creates a system one.',
    summary: 'Create a new profession',
  })
  @ApiCreated(ProfessionDto, 'The profession created')
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CREATE, 409: 'Conflict, profession already exists' })
  async create(@Body() createProfessionDto: CreateProfessionDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = CreateProfessionDto.toCommand(createProfessionDto, userId, roles);
    const entity = await this.commandBus.execute<CreateProfessionCommand, Profession>(command);
    return ProfessionDto.fromEntity(entity);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the profession' })
  @ApiOperation({
    operationId: 'updateProfession',
    description:
      'Changes a profession. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Update profession by id',
  })
  @ApiOkResponse({ type: ProfessionDto, description: 'The profession after the change' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 404: 'Profession not found' })
  async updateSettings(@Param('id') id: string, @Body() updateProfessionDto: UpdateProfessionDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = UpdateProfessionDto.toCommand(id, updateProfessionDto, userId, roles);
    const entity = await this.commandBus.execute<UpdateProfessionCommand, Profession>(command);
    return ProfessionDto.fromEntity(entity);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The profession is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the profession' })
  @ApiOperation({
    operationId: 'deleteProfession',
    description:
      'Deletes a profession. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Delete profession by id',
  })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Profession not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = new DeleteProfessionCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }
}
