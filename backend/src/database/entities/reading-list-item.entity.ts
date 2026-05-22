import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum ReadingStatus {
  WANT_TO_READ = 'want_to_read',
  READING_NOW = 'reading_now',
  FINISHED = 'finished',
}

@Entity('reading_list_items')
@Unique(['userId', 'olid'])
export class ReadingListItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  @Index()
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user!: User;

  @Column()
  @Index()
  olid!: string;

  @Column({
    type: 'enum',
    enum: ReadingStatus,
  })
  status!: ReadingStatus;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
