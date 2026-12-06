import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags, ApiNoContentResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { GetRealmQuery } from '../../application/cqrs/queries/get-realm.query.js';
import { GetRealmsQuery } from '../../application/cqrs/queries/get-realms.query.js';
import { RealmDto, RealmPageDto } from './dto/realm.dto.js';
import { Realm } from '../../domain/aggregates/realm.js';
import { CreateRealmDto } from './dto/create-realm.dto.js';
import { UpdateRealmDto } from './dto/update-realm.dto.js';
import { CreateRealmCommand } from '../../application/cqrs/commands/create-realm.command.js';
import { DeleteRealmCommand } from '../../application/cqrs/commands/delete-realm.command.js';
import { UpdateRealmCommand } from '../../application/cqrs/commands/update-realm.command.js';
import { Page } from '../../../shared/application/pagination/page.js';
import { RealmQueryDto } from './dto/realm-query.dto.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { ApiErrors, FORBIDDEN_CHANGE, FORBIDDEN_CREATE } from '../../../shared/interfaces/http/api-errors.decorator.js';
import { ShareRealmDto } from './dto/share-realm.dto.js';
import { ShareRealmCommand } from '../../application/cqrs/commands/share-realm.command.js';
import { UnshareRealmCommand } from '../../application/cqrs/commands/unshare-realm.command.js';
import { GetRealmSharesQuery } from '../../application/cqrs/queries/get-realm-shares.query.js';
import { EntityShareDto } from '../../../shared/interfaces/http/dto/entity-share.dto.js';
import type { EntityShare } from '../../../shared/domain/entities/entity-share.js';
import { GetRealmAccessQuery } from '../../application/cqrs/queries/get-realm-access.query.js';
import type { AccessLevel } from '../../../shared/domain/services/entity-access.js';
import { RealmAccessDto } from './dto/realm-access.dto.js';
import { RealmAccessMapQueryDto, RealmLevelDto } from './dto/realm-access-map.dto.js';
import { GetRealmAccessMapQuery } from '../../application/cqrs/queries/get-realm-access-map.query.js';
import type { RealmLevel } from '../../application/cqrs/handlers/get-realm-access-map.handler.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/realms')
@ApiTags('Realms')
export class RealmController {
  constructor(
    private commandBus: CommandBus,
    private queryBus: QueryBus,
  ) {}

  // Before `:id`, which would take `access` for a realm id.
  @Get('access')
  @ApiOperation({
    operationId: 'findRealmAccessMap',
    description:
      'Returns the realms a user reads, each with the level of access. It is meant for the other RMU APIs, which call it with their service token.',
    summary: 'Every realm a user reads, with the level, for other APIs with the service token',
  })
  @ApiOkResponse({ type: [RealmLevelDto], description: 'The realms the user reads, each with its level of access' })
  @ApiErrors({ 400: 'Missing userId', 403: 'The caller is not an admin (the service account)' })
  async findAccessMap(@Query() dto: RealmAccessMapQueryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.queryBus.execute<GetRealmAccessMapQuery, RealmLevel[]>(new GetRealmAccessMapQuery(dto.userId, user.id, user.roles));
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the realm' })
  @ApiOperation({
    operationId: 'findRealmById',
    description:
      'Returns one realm. A realm is read by its owner, by the friends it is shared with, by the members of the games played in it and, when it is public, by every signed-in user.',
    summary: 'Find realm by id',
  })
  @ApiOkResponse({ type: RealmDto, description: 'The realm' })
  @ApiErrors({ 404: 'Realm not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const query = new GetRealmQuery(id, user.id, user.roles);
    const entity = await this.queryBus.execute<GetRealmQuery, Realm>(query);
    return RealmDto.fromEntity(entity, user);
  }

  @Get('')
  @ApiOperation({
    operationId: 'findRealms',
    description: 'Returns a page of the realms the user reads. `q` is an RSQL expression, and `page` and `size` select the page.',
    summary: 'Find realms by RSQL',
  })
  @ApiOkResponse({ type: RealmPageDto, description: 'The page of realms asked for' })
  @ApiErrors({ 400: 'Invalid RSQL query' })
  async find(@Query() dto: RealmQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const userId: string = user.id;
    const roles: string[] = user.roles;
    const query = new GetRealmsQuery(dto.q, dto.page, dto.size, userId, roles, dto.scope);
    const page = await this.queryBus.execute<GetRealmsQuery, Page<Realm>>(query);
    const mapped = page.content.map(realm => RealmDto.fromEntity(realm, user));
    return new Page<RealmDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiBody({ type: CreateRealmDto })
  @ApiOperation({
    operationId: 'createRealm',
    description: 'Creates a realm owned by the user. Only an administrator creates a system one.',
    summary: 'Create a new realm',
  })
  @ApiCreated(RealmDto, 'The realm created')
  @ApiErrors({
    400: 'Bad request, invalid data',
    403: `${FORBIDDEN_CREATE}, or generic set by a non-admin`,
    409: 'Conflict, realm already exists',
  })
  async create(@Body() dto: CreateRealmDto, @CurrentUser() user: AuthenticatedUser) {
    const command = CreateRealmDto.toCommand(dto, user.id, user.roles);
    const entity = await this.commandBus.execute<CreateRealmCommand, Realm>(command);
    return RealmDto.fromEntity(entity, user);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', description: 'Identifier of the realm' })
  @ApiOperation({
    operationId: 'updateRealm',
    description:
      'Changes a realm. Only the fields sent are changed. The body may carry the `version` that was read, and the change is rejected when the entity has changed since. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Update realm',
  })
  @ApiOkResponse({ type: RealmDto, description: 'The realm after the change' })
  @ApiErrors({ 400: 'Bad request, invalid data', 403: `${FORBIDDEN_CHANGE}, or generic changed by a non-admin`, 404: 'Realm not found' })
  async updateSettings(@Param('id') id: string, @Body() dto: UpdateRealmDto, @CurrentUser() user: AuthenticatedUser) {
    const command = UpdateRealmDto.toCommand(id, dto, user.id, user.roles);
    const entity = await this.commandBus.execute<UpdateRealmCommand, Realm>(command);
    return RealmDto.fromEntity(entity, user);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The realm is deleted' })
  @ApiParam({ name: 'id', description: 'Identifier of the realm' })
  @ApiOperation({
    operationId: 'deleteRealm',
    description:
      'Deletes a realm. Its races are deleted after it. Only its owner or an administrator may do it, and only an administrator when it is a system entity.',
    summary: 'Delete realm by id',
  })
  @ApiErrors({ 403: `${FORBIDDEN_CHANGE}; a realm with system races, admin only`, 404: 'Realm not found' })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const command = new DeleteRealmCommand(id, user.id, user.roles);
    await this.commandBus.execute(command);
  }

  @Get(':id/shares')
  @ApiParam({ name: 'id', description: 'Identifier of the realm' })
  @ApiOperation({
    operationId: 'findRealmShares',
    description: 'Returns the users the realm is shared with and the level each one has. Only who manages the realm reads them.',
    summary: 'Who the realm is shared with: only for who manages it',
  })
  @ApiOkResponse({ type: [EntityShareDto], description: 'The users the realm is shared with' })
  @ApiErrors({ 403: 'Not the owner or an admin', 404: 'Realm not found' })
  async findShares(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const shares = await this.queryBus.execute<GetRealmSharesQuery, readonly EntityShare[]>(
      new GetRealmSharesQuery(id, user.id, user.roles),
    );
    return shares.map(share => EntityShareDto.fromShare(share));
  }

  @Get(':id/access/:userId')
  @ApiParam({ name: 'id', description: 'Identifier of the realm' })
  @ApiParam({ name: 'userId', description: 'Identifier of the user' })
  @ApiOperation({
    operationId: 'findRealmAccess',
    description: 'Returns the access a user has to the realm. It is meant for the other RMU APIs, which call it with their service token.',
    summary: 'Access of a user to the realm, for other APIs with the service token',
  })
  @ApiOkResponse({ type: RealmAccessDto, description: 'The access of the user to the realm' })
  @ApiErrors({ 403: 'The caller is not an admin (the service account)', 404: 'Realm not found' })
  async findAccess(@Param('id') id: string, @Param('userId') userId: string, @CurrentUser() user: AuthenticatedUser) {
    const level = await this.queryBus.execute<GetRealmAccessQuery, AccessLevel>(new GetRealmAccessQuery(id, userId, user.id, user.roles));
    return { realmId: id, userId, level } satisfies RealmAccessDto;
  }

  @Put(':id/shares/:userId')
  @ApiBody({ type: ShareRealmDto })
  @ApiParam({ name: 'id', description: 'Identifier of the realm' })
  @ApiParam({ name: 'userId', description: 'Identifier of the user' })
  @ApiOperation({
    operationId: 'shareRealm',
    description:
      'Shares the realm with a user, with read or write access, or changes the level already given. The user must be an accepted friend of the owner.',
    summary: 'Give a friend read or write access to the realm, or change the level given',
  })
  @ApiOkResponse({ type: RealmDto, description: 'The realm with the access given' })
  @ApiErrors({
    400: 'Invalid level; not an accepted friend of the owner (share-not-friend); the owner (share-self); too many shares (share-limit-reached)',
    403: 'Not the owner or an admin',
    404: 'Realm not found',
    409: 'Stale version',
  })
  async share(
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
    @Body() dto: ShareRealmDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const command = new ShareRealmCommand(id, targetUserId, dto.level, user.id, user.roles, dto.version);
    const entity = await this.commandBus.execute<ShareRealmCommand, Realm>(command);
    return RealmDto.fromEntity(entity, user);
  }

  @Delete(':id/shares/:userId')
  @ApiParam({ name: 'id', description: 'Identifier of the realm' })
  @ApiParam({ name: 'userId', description: 'Identifier of the user' })
  @ApiQuery({ name: 'version', type: Number, required: false, description: 'Version of the realm that was read; a stale one is rejected' })
  @ApiOperation({
    operationId: 'unshareRealm',
    description: 'Stops sharing the realm with a user. It may be done by who manages the realm, or by that user to give up the access.',
    summary: 'Remove the access of a user: by who manages the realm, or by that user',
  })
  @ApiOkResponse({ type: RealmDto, description: 'The realm without the access of the user' })
  @ApiErrors({ 403: 'Not the owner, an admin or the user that had the access', 404: 'Realm not found', 409: 'Stale version' })
  async unshare(
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('version', new ParseIntPipe({ optional: true })) version?: number,
  ) {
    const command = new UnshareRealmCommand(id, targetUserId, user.id, user.roles, version);
    const entity = await this.commandBus.execute<UnshareRealmCommand, Realm>(command);
    return RealmDto.fromEntity(entity, user);
  }
}
