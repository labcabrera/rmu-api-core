import { RACE_GUARD, type RaceGuardPort } from '../../application/ports/race-guard.port.js';
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards, Inject } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiOkResponse, ApiOperation, ApiTags, ApiNoContentResponse, ApiParam } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { Race } from '../../domain/aggregates/race.js';
import { RaceDto, RacePageDto } from './dto/race.dto.js';
import { CreateRaceDto } from './dto/create-race.dto.js';
import { CopyRaceDto } from './dto/copy-race.dto.js';
import { CopyRaceCommand } from '../../application/cqrs/commands/copy-race.command.js';
import { DeleteRaceCommand } from '../../application/cqrs/commands/delete-race.command.js';
import { GetRaceQuery } from '../../application/cqrs/queries/get-race.query.js';
import { GetRacesQuery } from '../../application/cqrs/queries/get-races.query.js';
import { UpdateRaceDto } from './dto/update-race.dto.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { PagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { AddRaceTraitDto } from './dto/add-race-trait.dto.js';
import { DeleteRaceTraitCommand } from '../../application/cqrs/commands/delete-race-trait.command.js';
import { AddRaceSkillBonusDto } from './dto/add-race-skill-bonus.dto.js';
import { AddRaceSkillBonusCommand } from '../../application/cqrs/commands/add-race-skill-bonus.command.js';
import { CreateRaceCommand } from '../../application/cqrs/commands/create-race.command.js';
import { AddRaceTraitCommand } from '../../application/cqrs/commands/add-race-trait.command.js';
import { UpdateRaceCommand } from '../../application/cqrs/commands/update-race.command.js';
import { DeleteRaceSkillBonusCommand } from '../../application/cqrs/commands/delete-race-skill-bonus.command.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/races')
@ApiTags('Races')
export class RaceController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    @Inject(RACE_GUARD) private readonly guard: RaceGuardPort,
  ) {}

  /** `access` follows the realm (spec 069): one read of the realms per response. */
  private async toDtos(entities: Race[], user: AuthenticatedUser): Promise<RaceDto[]> {
    const levels = await this.guard.accessOf(entities, user.id, user.roles);
    return entities.map((entity, i) => RaceDto.fromEntity(entity, levels[i] === 'none' ? undefined : levels[i]));
  }

  private async toDto(entity: Race, user: AuthenticatedUser): Promise<RaceDto> {
    return (await this.toDtos([entity], user))[0];
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiOperation({
    operationId: 'findRaceById',
    description: 'Returns one race. A race is read by who reads its realm.',
    summary: 'Find race by id',
  })
  @ApiOkResponse({ type: RaceDto, description: 'The race' })
  @ApiErrors({ 404: 'Race not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetRaceQuery(id, userId, roles);
    const entity = await this.queryBus.execute<GetRaceQuery, Race>(query);
    return this.toDto(entity, user);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findRaces',
    description: 'Returns a page of the races the user reads. `q` is an RSQL expression, and `page` and `size` select the page.',
    summary: 'Find races by RSQL',
  })
  @ApiOkResponse({ type: RacePageDto, description: 'The page of races asked for' })
  @ApiErrors({ 400: 'Invalid RSQL query' })
  async find(@Query() dto: PagedQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetRacesQuery(dto.q, dto.page, dto.size, userId, roles);
    const page = await this.queryBus.execute<GetRacesQuery, Page<Race>>(query);
    const mapped = await this.toDtos(page.content, user);
    return new Page<RaceDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiOperation({
    operationId: 'createRace',
    description: 'Creates a race in a realm the user can change. Only an administrator creates a system one.',
    summary: 'Create a new race',
  })
  @ApiCreated(RaceDto, 'The race created')
  @ApiErrors({
    400: 'Bad request, invalid data or unknown realm',
    403: `${FORBIDDEN_CREATE}, or no permission to change the realm`,
    409: 'Conflict, race already exists',
  })
  async create(@Body() createRaceDto: CreateRaceDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const command = CreateRaceDto.toCommand(createRaceDto, userId, roles);
    const entity = await this.commandBus.execute<CreateRaceCommand, Race>(command);
    return this.toDto(entity, user);
  }

  @Post(':id/copy')
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiOperation({
    operationId: 'copyRace',
    description:
      'Creates a new race with the content of one the user reads, in a realm the user can change. The new race belongs to the user.',
    summary: 'Copy a race into a realm the user can change',
  })
  @ApiCreated(RaceDto, 'The new race')
  @ApiErrors({
    400: 'Bad request, invalid data or unknown realm',
    403: `${FORBIDDEN_CREATE}, or no permission to change the realm`,
    404: 'Race not found',
  })
  async copy(@Param('id') id: string, @Body() dto: CopyRaceDto, @CurrentUser() user: AuthenticatedUser) {
    const command = CopyRaceDto.toCommand(id, dto, user.id, user.roles);
    const entity = await this.commandBus.execute<CopyRaceCommand, Race>(command);
    return this.toDto(entity, user);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiOperation({
    operationId: 'updateRace',
    description:
      'Changes a race. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. It may be done by who changes its realm, and only by an administrator when it is a system entity.',
    summary: 'Update race by id',
  })
  @ApiOkResponse({ type: RaceDto, description: 'The race after the change' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 404: 'Race not found' })
  async updateSettings(@Param('id') id: string, @Body() updateRaceDto: UpdateRaceDto, @CurrentUser() user: AuthenticatedUser) {
    const userId = user.id;
    const roles = user.roles;
    const command = UpdateRaceDto.toCommand(id, updateRaceDto, userId, roles);
    const entity = this.commandBus.execute<UpdateRaceCommand, Race>(command);
    return this.toDto(await entity, user);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The race is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiOperation({
    operationId: 'deleteRace',
    description: 'Deletes a race. It may be done by who changes its realm, and only by an administrator when it is a system entity.',
    summary: 'Delete race by id',
  })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Race not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const userId = user.id;
    const roles = user.roles;
    const command = new DeleteRaceCommand(id, userId, roles);
    await this.commandBus.execute(command);
  }

  @Post(':id/traits')
  @HttpCode(200)
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiOperation({
    operationId: 'addTrait',
    description: 'Adds a trait to the race and returns the race. It may be done by who changes the race.',
    summary: 'Add a trait to a race',
  })
  @ApiOkResponse({ type: RaceDto, description: 'The race with the trait added' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 409: 'Conflict, race already exists' })
  async addTrait(@Param('id') id: string, @Body() addRaceTraitDto: AddRaceTraitDto, @CurrentUser() user: AuthenticatedUser) {
    const userId = user.id;
    const roles = user.roles;
    const command = AddRaceTraitDto.toCommand(id, addRaceTraitDto, userId, roles);
    const entity = await this.commandBus.execute<AddRaceTraitCommand, Race>(command);
    return this.toDto(entity, user);
  }

  @Post(':id/skill-bonuses')
  @HttpCode(200)
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiOperation({
    operationId: 'addSkillBonus',
    description: 'Adds a bonus to a skill to the race and returns the race. It may be done by who changes the race.',
    summary: 'Add a skill bonus to a race',
  })
  @ApiOkResponse({ type: RaceDto, description: 'The race with the skill bonus added' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: FORBIDDEN_CHANGE, 409: 'Conflict, race already exists' })
  async addSkillBonus(@Param('id') id: string, @Body() dto: AddRaceSkillBonusDto, @CurrentUser() user: AuthenticatedUser) {
    const userId = user.id;
    const roles = user.roles;
    const command = AddRaceSkillBonusDto.toCommand(id, dto, userId, roles);
    const entity = await this.commandBus.execute<AddRaceSkillBonusCommand, Race>(command);
    return this.toDto(entity, user);
  }

  @Delete(':id/traits/:traitId')
  @HttpCode(200)
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiParam({ name: 'traitId', description: 'Identifier of the trait' })
  @ApiOperation({
    operationId: 'removeTrait',
    description: 'Removes a trait from the race and returns the race. It may be done by who changes the race.',
    summary: 'Remove a trait from a race',
  })
  @ApiOkResponse({ type: RaceDto, description: 'The race without the trait' })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Race or trait not found' })
  async removeTrait(@Param('id') id: string, @Param('traitId') traitId: string, @CurrentUser() user: AuthenticatedUser) {
    const userId = user.id;
    const roles = user.roles;
    const command = new DeleteRaceTraitCommand(id, traitId, userId, roles);
    const entity = await this.commandBus.execute<DeleteRaceTraitCommand, Race>(command);
    return this.toDto(entity, user);
  }

  @Delete(':id/skill-bonuses/:skillId')
  @HttpCode(200)
  @ApiParam({ name: 'id', description: 'Identifier of the race' })
  @ApiParam({ name: 'skillId', description: 'Identifier of the skill' })
  @ApiOperation({
    operationId: 'removeSkillBonus',
    description: 'Removes the bonus to a skill from the race and returns the race. It may be done by who changes the race.',
    summary: 'Remove a skill bonus from a race',
  })
  @ApiOkResponse({ type: RaceDto, description: 'The race without the skill bonus' })
  @ApiErrors({ 403: FORBIDDEN_CHANGE, 404: 'Race or skill bonus not found' })
  async removeSkillBonus(
    @Param('id') id: string,
    @Param('skillId') skillId: string,
    @Query('specialization') specialization: string | null,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const userId = user.id;
    const roles = user.roles;
    const command = new DeleteRaceSkillBonusCommand(id, skillId, specialization, userId, roles);
    const entity = await this.commandBus.execute<DeleteRaceSkillBonusCommand, Race>(command);
    return this.toDto(entity, user);
  }
}
