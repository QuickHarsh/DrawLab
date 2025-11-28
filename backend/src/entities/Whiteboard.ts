import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class Whiteboard {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ nullable: true })
    name!: string;

    @Column("jsonb", { nullable: true })
    data: any;

    @Column({ nullable: true })
    ownerId!: string;

    @Column("simple-array", { nullable: true })
    collaboratorIds!: string[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
