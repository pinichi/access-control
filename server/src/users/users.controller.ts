import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Public } from '../auth/public.decorator';
import { CreateUserDto } from './user.dto';
import { UserDto } from './user.dto';
import { UsersService } from './users.service';

@ApiTags('users') // swagger 문서화
@Controller('api/user') // url 경로 설정
@UseGuards(JwtAuthGuard) // 인증 인가 체크
@ApiBearerAuth() // swagger에 jwt 입력 추가
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @Post()
  @ApiOperation({
    summary: '회원 가입',
    description: '새로운 사용자를 등록하고 입주민 인증을 요청합니다.',
  })
  @ApiResponse({ status: 201, description: '회원가입 성공', type: UserDto })
  @ApiResponse({ status: 409, description: '이미 존재하는 이메일' })
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    delete user.password;
    return user;
  }

  @Get()
  @ApiOperation({
    summary: '전체 사용자 조회',
    description: '등록된 모든 사용자 목록을 조회합니다.',
  })
  @ApiResponse({ status: 200, description: '조회 성공', type: [UserDto] })
  async findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '사용자 상세 조회', description: 'ID로 특정 사용자 정보를 조회합니다.' })
  @ApiParam({ name: 'id', description: '사용자 UUID' })
  @ApiResponse({ status: 200, description: '조회 성공', type: UserDto })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findOne(id);
    delete user.password;
    return user;
  }

  @Delete(':id')
  @ApiOperation({ summary: '사용자 삭제', description: '특정 사용자를 삭제합니다.' })
  @ApiParam({ name: 'id', description: '사용자 UUID' })
  @ApiResponse({ status: 200, description: '삭제 성공' })
  @ApiResponse({ status: 404, description: '사용자를 찾을 수 없음' })
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
