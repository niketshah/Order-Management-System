import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1763040205618 implements MigrationInterface {
  name = 'Migration1763040205618';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`order_stock_master\` (\`id\` int NOT NULL AUTO_INCREMENT, \`companyId\` int NOT NULL, \`name\` varchar(255) NOT NULL, \`guid\` varchar(255) NULL, \`unit\` varchar(255) NULL, \`rate\` decimal(16,2) NOT NULL DEFAULT '0.00', \`qty\` decimal(16,4) NOT NULL DEFAULT '0.0000', \`assets\` text NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`deletedAt\` datetime(6) NULL, \`createdByIp\` varchar(255) NOT NULL, \`updatedByIp\` varchar(255) NULL, \`createdBy\` int NULL, \`updatedBy\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );

    await queryRunner.query(
      `ALTER TABLE \`order_stock_master\` ADD CONSTRAINT \`FK_470277351fc32e9878d785e52ba\` FOREIGN KEY (\`companyId\`) REFERENCES \`companies\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_stock_master\` ADD CONSTRAINT \`FK_445fb37b4d2fea8759d148231c7\` FOREIGN KEY (\`createdBy\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_stock_master\` ADD CONSTRAINT \`FK_56e52ab7b931989bfb155020cb7\` FOREIGN KEY (\`updatedBy\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
