import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { AccomationOcrJob } from './accomationOcrJob.entity';

@Entity({ name: 'accomation_ocr_job_response' })
export class AccomationOcrJobResponse {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => AccomationOcrJob)
  @JoinColumn({ name: 'accomationOcrJobId' })
  accomationOcrJob: AccomationOcrJob;

  @Column({ type: 'int', nullable: true })
  accomationOcrJobId: number;

  @Column({ type: 'json', nullable: true })
  processData: Object;
}
