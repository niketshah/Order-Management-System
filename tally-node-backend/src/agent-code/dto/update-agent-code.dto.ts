import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateAgentCodeDto } from './create-agent-code.dto';
import { IsNumber } from 'class-validator';

export class UpdateAgentCodeDto extends CreateAgentCodeDto {}
