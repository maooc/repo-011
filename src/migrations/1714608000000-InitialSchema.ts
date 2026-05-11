import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1714608000000 implements MigrationInterface {
  name = 'InitialSchema1714608000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "public"."role_enum" AS ENUM('dealer', 'warehouse', 'inspector', 'customer_service', 'admin')`);
    await queryRunner.query(`CREATE TYPE "public"."return_status_enum" AS ENUM('submitted', 'received', 'inspected', 'resolved', 'closed', 'rejected')`);
    await queryRunner.query(`CREATE TYPE "public"."inspection_result_enum" AS ENUM('quality_issue', 'user_damage', 'no_issue')`);
    await queryRunner.query(`CREATE TYPE "public"."resolution_type_enum" AS ENUM('refund', 'replacement', 'repair')`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "username" character varying NOT NULL,
        "password" character varying NOT NULL,
        "name" character varying NOT NULL,
        "role" "public"."role_enum" NOT NULL DEFAULT 'dealer',
        "email" character varying,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_97672ac88f789774dd47f7c8be" UNIQUE ("username"),
        CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b743" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "return_requests" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "serial_no" character varying NOT NULL,
        "product_name" character varying NOT NULL,
        "product_sku" character varying,
        "reason_description" text NOT NULL,
        "quantity" integer NOT NULL DEFAULT '1',
        "status" "public"."return_status_enum" NOT NULL DEFAULT 'submitted',
        "dealer_name" character varying NOT NULL,
        "dealer_contact" character varying,
        "reject_reason" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "createdById" uuid,
        CONSTRAINT "UQ_serial_no_status" UNIQUE ("serial_no", "status"),
        CONSTRAINT "PK_0a2f1e1e6f68c2e4c1b9a0b1c2d3e4" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "receiving_records" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "warehouse_location" character varying NOT NULL,
        "quantity" integer NOT NULL,
        "condition_notes" text,
        "received_at" TIMESTAMP NOT NULL DEFAULT now(),
        "returnRequestId" uuid NOT NULL,
        "operatorId" uuid NOT NULL,
        CONSTRAINT "PK_1a2f1e1e6f68c2e4c1b9a0b1c2d3e4" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "inspection_records" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "result" "public"."inspection_result_enum" NOT NULL,
        "defect_description" text,
        "inspection_notes" text NOT NULL,
        "inspection_report_url" character varying,
        "inspected_at" TIMESTAMP NOT NULL DEFAULT now(),
        "returnRequestId" uuid NOT NULL,
        "inspectorId" uuid NOT NULL,
        CONSTRAINT "PK_2a2f1e1e6f68c2e4c1b9a0b1c2d3e4" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "resolution_records" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "type" "public"."resolution_type_enum" NOT NULL,
        "amount" numeric(10,2),
        "new_product_sku" character varying,
        "new_product_name" character varying,
        "resolution_notes" text NOT NULL,
        "resolved_at" TIMESTAMP NOT NULL DEFAULT now(),
        "returnRequestId" uuid NOT NULL,
        "operatorId" uuid NOT NULL,
        CONSTRAINT "PK_3a2f1e1e6f68c2e4c1b9a0b1c2d3e4" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "action_type" character varying NOT NULL,
        "from_status" "public"."return_status_enum",
        "to_status" "public"."return_status_enum",
        "details" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "returnRequestId" uuid,
        "operatorId" uuid,
        CONSTRAINT "PK_4a2f1e1e6f68c2e4c1b9a0b1c2d3e4" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "return_requests"
      ADD CONSTRAINT "FK_return_requests_createdBy"
      FOREIGN KEY ("createdById") REFERENCES "users"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "receiving_records"
      ADD CONSTRAINT "FK_receiving_records_returnRequest"
      FOREIGN KEY ("returnRequestId") REFERENCES "return_requests"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "receiving_records"
      ADD CONSTRAINT "FK_receiving_records_operator"
      FOREIGN KEY ("operatorId") REFERENCES "users"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "inspection_records"
      ADD CONSTRAINT "FK_inspection_records_returnRequest"
      FOREIGN KEY ("returnRequestId") REFERENCES "return_requests"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "inspection_records"
      ADD CONSTRAINT "FK_inspection_records_inspector"
      FOREIGN KEY ("inspectorId") REFERENCES "users"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "resolution_records"
      ADD CONSTRAINT "FK_resolution_records_returnRequest"
      FOREIGN KEY ("returnRequestId") REFERENCES "return_requests"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "resolution_records"
      ADD CONSTRAINT "FK_resolution_records_operator"
      FOREIGN KEY ("operatorId") REFERENCES "users"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "audit_logs"
      ADD CONSTRAINT "FK_audit_logs_returnRequest"
      FOREIGN KEY ("returnRequestId") REFERENCES "return_requests"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      ALTER TABLE "audit_logs"
      ADD CONSTRAINT "FK_audit_logs_operator"
      FOREIGN KEY ("operatorId") REFERENCES "users"("id")
      ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP CONSTRAINT "FK_audit_logs_operator"`);
    await queryRunner.query(`ALTER TABLE "audit_logs" DROP CONSTRAINT "FK_audit_logs_returnRequest"`);
    await queryRunner.query(`ALTER TABLE "resolution_records" DROP CONSTRAINT "FK_resolution_records_operator"`);
    await queryRunner.query(`ALTER TABLE "resolution_records" DROP CONSTRAINT "FK_resolution_records_returnRequest"`);
    await queryRunner.query(`ALTER TABLE "inspection_records" DROP CONSTRAINT "FK_inspection_records_inspector"`);
    await queryRunner.query(`ALTER TABLE "inspection_records" DROP CONSTRAINT "FK_inspection_records_returnRequest"`);
    await queryRunner.query(`ALTER TABLE "receiving_records" DROP CONSTRAINT "FK_receiving_records_operator"`);
    await queryRunner.query(`ALTER TABLE "receiving_records" DROP CONSTRAINT "FK_receiving_records_returnRequest"`);
    await queryRunner.query(`ALTER TABLE "return_requests" DROP CONSTRAINT "FK_return_requests_createdBy"`);

    await queryRunner.query(`DROP TABLE "audit_logs"`);
    await queryRunner.query(`DROP TABLE "resolution_records"`);
    await queryRunner.query(`DROP TABLE "inspection_records"`);
    await queryRunner.query(`DROP TABLE "receiving_records"`);
    await queryRunner.query(`DROP TABLE "return_requests"`);
    await queryRunner.query(`DROP TABLE "users"`);

    await queryRunner.query(`DROP TYPE "public"."resolution_type_enum"`);
    await queryRunner.query(`DROP TYPE "public"."inspection_result_enum"`);
    await queryRunner.query(`DROP TYPE "public"."return_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."role_enum"`);
  }
}
