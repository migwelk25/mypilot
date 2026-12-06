import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  AuthService,
  type LoginInput,
  type RegisterInput,
} from './auth.service';
import { JwtAuthGuard, type JwtPayload } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() body: RegisterInput) {
    return this.authService.register(body);
  }

  @Post('login')
  login(@Body() body: LoginInput) {
    return this.authService.login(body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: JwtPayload) {
    return user;
  }
}