import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';

export class AssignAgentCodeToUsersDto {
  @ApiProperty()
  @IsNumber()
  agentCodeId: number;

  @ApiProperty({ nullable: true })
  @IsNumber({}, { each: true })
  @IsOptional()
  userIds: number[] | null;
}
