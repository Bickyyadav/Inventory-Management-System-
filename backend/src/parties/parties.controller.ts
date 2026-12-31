import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreatePartyReminderDto } from './dto/create-party-reminder.dto.js';
import { CreatePartyDto } from './dto/create-party.dto.js';
import { QueryPartyDto } from './dto/query-party.dto.js';
import { UpdatePartyDto } from './dto/update-party.dto.js';
import { PartiesService } from './parties.service.js';

@Controller('parties')
export class PartiesController {
  constructor(private readonly partiesService: PartiesService) {}

  @Get()
  findAll(@Query() query: QueryPartyDto) {
    return this.partiesService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreatePartyDto) {
    return this.partiesService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.partiesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePartyDto) {
    return this.partiesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.partiesService.remove(id);
  }

  @Get(':id/ledger')
  getLedger(@Param('id') id: string) {
    return this.partiesService.getLedger(id);
  }

  @Post(':id/reminders')
  createReminder(
    @Param('id') id: string,
    @Body() dto: CreatePartyReminderDto,
  ) {
    return this.partiesService.createReminder(id, dto);
  }
}
