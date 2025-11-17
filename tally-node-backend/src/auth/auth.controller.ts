import { Body, Controller, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { responseMessage } from '../common/utilities/responseMessages.utils';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { LogoutUserDto } from './dto/logout-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordChangePasswordDto } from './dto/forgot-password-change-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { Throttle } from '@nestjs/throttler';

@ApiBearerAuth('authorization')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Throttle({ default: { limit: 50, ttl: 5 * 60 * 1000 } })
  async register(@Body() registerUserDto: RegisterUserDto, @Req() req: Request) {
    try {
      const data = await this.authService.register(registerUserDto, req);
      return { data, message: responseMessage.addMessage('User') };
    } catch (error) {
      throw error;
    }
  }

  @Post('login')
  @Throttle({ default: { limit: 50, ttl: 5 * 60 * 1000 } })
  async login(@Body() loginUserDTO: LoginUserDto, @Req() req: Request) {
    try {
      const data = await this.authService.login(loginUserDTO, req);
      return { data, message: responseMessage.login('User') };
    } catch (error) {
      throw error;
    }
  }

  @Post('logout')
  async logout(@Body() logoutUserDto: LogoutUserDto, @Req() req: ExtendedRequest) {
    try {
      await this.authService.logout(logoutUserDto, req);
      return { message: responseMessage.logout('User') };
    } catch (error) {
      throw error;
    }
  }

  @Post('changePassword')
  async changePassword(@Body() changePasswordDto: ChangePasswordDto, @Req() req: Request) {
    try {
      await this.authService.changePassword(changePasswordDto, req);
      return { message: responseMessage.updateMessage('Password') };
    } catch (error) {
      throw error;
    }
  }

  @Post('forgotPassword/sendOtp')
  @Throttle({ default: { limit: 5, ttl: 5 * 60 * 1000 } })
  async sendOtp(@Body() sendOtpDto: SendOtpDto, @Req() req: Request) {
    try {
      await this.authService.sendOtp(sendOtpDto, req);
      return { message: responseMessage.sentMessage('OTP') };
    } catch (error) {
      throw error;
    }
  }

  @Post('forgotPassword/verifyOtp')
  @Throttle({ default: { limit: 5, ttl: 5 * 60 * 1000 } })
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    try {
      await this.authService.verifyForgotPassowrdOtp(verifyOtpDto);
      return { message: responseMessage.verifiedMessage('OTP') };
    } catch (error) {
      throw error;
    }
  }

  @Post('forgotPassword/changePassword')
  async changeVerifiedPassword(@Body() forgotPasswordChangePasswordDto: ForgotPasswordChangePasswordDto, @Req() req: Request) {
    try {
      await this.authService.changeVerifiedPassword(forgotPasswordChangePasswordDto, req);
      return { message: responseMessage.updateMessage('Password') };
    } catch (error) {
      throw error;
    }
  }
}
