import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ReminderType } from '../../generated/prisma/enums.js';

export class CreatePartyReminderDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsEnum(ReminderType)
  @IsOptional()
  type?: ReminderType;

  @IsDateString()
  @IsOptional()
  dueAt?: string;

  @IsString()
  @IsOptional()
  description?: string;
}
