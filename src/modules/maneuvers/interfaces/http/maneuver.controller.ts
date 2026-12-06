import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiQuery, ApiTags, ApiParam } from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { PercentManeuverResultDto } from './dto/percent-maneuver-result.dto.js';
import { PercentManeuverQuery } from '../../application/cqrs/queries/percent-maneuver.query.js';
import { AbsoluteManeuverQuery } from '../../application/cqrs/queries/absolute-maneuver.query.js';
import { AbsoluteManeuverResultDto } from './dto/absolute-maneuver-result.dto.js';
import { EnduranceManeuverResultDto } from './dto/endurance-maneuver-result.dto.js';
import { EnduranceManeuverQuery } from '../../application/cqrs/queries/endurance-maneuver.query.js';
import { AbsoluteManeuverTableDto } from './dto/absolute-maneuver-table.dto.js';
import { AbsoluteManeuverTableProvider } from '../../application/services/absolute-maneuver-table.provider.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors } from '../../../shared/interfaces/http/api-errors.decorator.js';
import { ManeuverRollQueryDto, UnusualEventManeuverRollQueryDto } from './dto/maneuver-roll-query.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/maneuvers')
@ApiTags('Maneuvers')
export class ManeuverController {
  constructor(
    private tableProvider: AbsoluteManeuverTableProvider,
    private queryBus: QueryBus,
  ) {}

  @Get('/percent')
  @ApiOperation({
    operationId: 'percentManeuver',
    description: 'Resolves a percent maneuver from the roll sent and returns the percentage achieved.',
    summary: 'Get percent maneuver result',
  })
  @ApiOkResponse({ type: PercentManeuverResultDto, description: 'The result of the maneuver' })
  @ApiErrors({ 400: 'Missing or non-integer roll' })
  async percentManeuver(
    @Query() rollQuery: ManeuverRollQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<PercentManeuverResultDto> {
    const query = new PercentManeuverQuery(rollQuery.roll, user.id, user.roles);
    const entity = await this.queryBus.execute<PercentManeuverQuery, PercentManeuverResultDto>(query);
    return PercentManeuverResultDto.fromEntity(entity);
  }

  @Get('/absolute')
  @ApiOperation({
    operationId: 'absoluteManeuver',
    summary: 'Get absolute maneuver result',
    description: 'Resolves an absolute maneuver from the roll sent, with the table named or the generic one, and returns its result.',
  })
  @ApiQuery({
    name: 'table',
    type: String,
    required: false,
    description: 'Name of the table to resolve with; generic when missing',
    example: 'generic',
  })
  @ApiOkResponse({ type: AbsoluteManeuverResultDto, description: 'The result of the maneuver' })
  @ApiErrors({ 400: 'Missing or non-integer roll, or an unusualEvent that is not true or false', 404: 'Unknown absolute maneuver table' })
  async absoluteManeuver(
    @Query() rollQuery: UnusualEventManeuverRollQueryDto,
    @Query('table') table: string | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<AbsoluteManeuverResultDto> {
    const query = new AbsoluteManeuverQuery(rollQuery.roll, table, rollQuery.unusualEvent, user.id, user.roles);
    const entity = await this.queryBus.execute<AbsoluteManeuverQuery, AbsoluteManeuverResultDto>(query);
    return AbsoluteManeuverResultDto.fromEntity(entity);
  }

  @Get('/absolute/tables/:tableName')
  @ApiParam({ name: 'tableName', description: 'Name of the table' })
  @ApiOperation({
    operationId: 'absoluteManeuverTable',
    description: 'Returns one table of absolute maneuvers with its rows.',
    summary: 'Get absolute maneuver table',
  })
  @ApiOkResponse({ type: AbsoluteManeuverTableDto, description: 'The table' })
  @ApiErrors({ 404: 'Unknown absolute maneuver table' })
  async absoluteManeuverTable(@Param('tableName') tableName: string): Promise<AbsoluteManeuverTableDto> {
    const table = await this.tableProvider.getTable(tableName);
    return AbsoluteManeuverTableDto.fromEntity(table);
  }

  @Get('/absolute/tables')
  @ApiOperation({
    operationId: 'getAbsoluteManeuverTables',
    description: 'Returns the names of the tables of absolute maneuvers.',
    summary: 'Get absolute maneuver tables',
  })
  @ApiOkResponse({ type: [String], description: 'The names of the tables' })
  @ApiErrors()
  async getAbsoluteManeuverTables(): Promise<string[]> {
    return await this.tableProvider.getTableNames();
  }

  @Get('/endurance')
  @ApiOperation({
    operationId: 'enduranceManeuver',
    description: 'Resolves an endurance maneuver from the roll sent and returns its result.',
    summary: 'Get endurance maneuver result',
  })
  @ApiOkResponse({ type: EnduranceManeuverResultDto, description: 'The result of the maneuver' })
  @ApiErrors({ 400: 'Missing or non-integer roll, or an unusualEvent that is not true or false' })
  async enduranceManeuver(
    @Query() rollQuery: UnusualEventManeuverRollQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<EnduranceManeuverResultDto> {
    const query = new EnduranceManeuverQuery(rollQuery.roll, rollQuery.unusualEvent, user.id, user.roles);
    const entity = await this.queryBus.execute<EnduranceManeuverQuery, EnduranceManeuverResultDto>(query);
    return EnduranceManeuverResultDto.fromEntity(entity);
  }
}
