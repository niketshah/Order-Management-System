import { Controller } from '@nestjs/common';
import { ReportSequencePrefixesService } from './report-sequence-prefixes.service';

@Controller('report-sequence-prefixes')
export class ReportSequencePrefixesController {
  constructor(private readonly reportSequencePrefixesService: ReportSequencePrefixesService) {}
}
