-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "sabun" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "org_cd" TEXT,
    "org_nm" TEXT,
    "mail_id" TEXT,
    "jikwee_nm" TEXT,
    "hand_phone" TEXT,
    "use_yn" TEXT NOT NULL DEFAULT 'Y',
    "role_cd" TEXT NOT NULL DEFAULT 'USER',
    "note" TEXT,
    "refresh_token" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_approvals" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "sabun" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "org_cd" TEXT,
    "role_cd" TEXT NOT NULL DEFAULT 'USER',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "reviewed_by" TEXT,

    CONSTRAINT "user_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "menus" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "menu_cd" TEXT NOT NULL,
    "menu_nm" TEXT NOT NULL,
    "menu_path" TEXT,
    "parent_cd" TEXT,
    "menu_icon" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "use_yn" TEXT NOT NULL DEFAULT 'Y',

    CONSTRAINT "menus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "codes" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "group_cd" TEXT NOT NULL,
    "group_nm" TEXT,
    "code_cd" TEXT NOT NULL,
    "code_nm" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "use_yn" TEXT NOT NULL DEFAULT 'Y',
    "note" TEXT,

    CONSTRAINT "codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "org_cd" TEXT NOT NULL,
    "org_nm" TEXT NOT NULL,
    "parent_cd" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "use_yn" TEXT NOT NULL DEFAULT 'Y',

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quick_menus" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "sabun" TEXT NOT NULL,
    "menu_cd" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "quick_menus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resource_ids" TEXT[],
    "details" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employees" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "employee_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "org_cd" TEXT,
    "org_nm" TEXT,
    "jikwee_nm" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "join_date" TIMESTAMP(3),
    "leave_date" TIMESTAMP(3),
    "phone" TEXT,
    "email" TEXT,
    "company_id" TEXT,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendances" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "sabun" TEXT NOT NULL,
    "sdate" TIMESTAMP(3) NOT NULL,
    "gnt_cd" TEXT NOT NULL,
    "gnt_nm" TEXT,
    "start_time" TEXT,
    "end_time" TEXT,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "attendances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "companies" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "company_cd" TEXT NOT NULL,
    "company_nm" TEXT NOT NULL,
    "biz_no" TEXT,
    "ceo_nm" TEXT,
    "address" TEXT,
    "phone" TEXT,
    "use_yn" TEXT NOT NULL DEFAULT 'Y',
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "companies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "company_visits" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "visit_date" TIMESTAMP(3) NOT NULL,
    "visitor_sabun" TEXT NOT NULL,
    "purpose" TEXT,
    "result" TEXT,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "company_visits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manager_mappings" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "manager_sabun" TEXT NOT NULL,
    "company_id" TEXT NOT NULL,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),

    CONSTRAINT "manager_mappings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "out_manages" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "sabun" TEXT NOT NULL,
    "out_type" TEXT NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "out_manages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "infrastructures" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "company_cd" TEXT,
    "infra_type" TEXT NOT NULL,
    "infra_name" TEXT NOT NULL,
    "specification" TEXT,
    "ip_address" TEXT,
    "location" TEXT,
    "manager" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "purchase_date" TIMESTAMP(3),
    "expire_date" TIMESTAMP(3),
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "infrastructures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "develop_staffs" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "staff_no" TEXT NOT NULL,
    "company_nm" TEXT,
    "project_nm" TEXT,
    "personnel_nm" TEXT,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "unit_price" INTEGER,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "develop_staffs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bulk_jobs" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "job_type" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "target_ids" TEXT[],
    "total_count" INTEGER NOT NULL,
    "processed_count" INTEGER NOT NULL DEFAULT 0,
    "failed_count" INTEGER NOT NULL DEFAULT 0,
    "failed_ids" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "params" JSONB,
    "result" JSONB,
    "error" TEXT,
    "created_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "bulk_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "file_uploads" (
    "id" TEXT NOT NULL,
    "enter_cd" TEXT NOT NULL,
    "original_name" TEXT NOT NULL,
    "stored_name" TEXT NOT NULL,
    "file_path" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "mime_type" TEXT,
    "related_table" TEXT,
    "related_id" TEXT,
    "uploaded_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "file_uploads_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "users_enter_cd_idx" ON "users"("enter_cd");

-- CreateIndex
CREATE INDEX "users_org_cd_idx" ON "users"("org_cd");

-- CreateIndex
CREATE UNIQUE INDEX "users_enter_cd_sabun_key" ON "users"("enter_cd", "sabun");

-- CreateIndex
CREATE UNIQUE INDEX "menus_enter_cd_menu_cd_key" ON "menus"("enter_cd", "menu_cd");

-- CreateIndex
CREATE UNIQUE INDEX "codes_enter_cd_group_cd_code_cd_key" ON "codes"("enter_cd", "group_cd", "code_cd");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_enter_cd_org_cd_key" ON "organizations"("enter_cd", "org_cd");

-- CreateIndex
CREATE UNIQUE INDEX "quick_menus_enter_cd_sabun_menu_cd_key" ON "quick_menus"("enter_cd", "sabun", "menu_cd");

-- CreateIndex
CREATE INDEX "audit_logs_enter_cd_created_at_idx" ON "audit_logs"("enter_cd", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_user_id_idx" ON "audit_logs"("user_id");

-- CreateIndex
CREATE INDEX "audit_logs_resource_idx" ON "audit_logs"("resource");

-- CreateIndex
CREATE INDEX "employees_enter_cd_status_idx" ON "employees"("enter_cd", "status");

-- CreateIndex
CREATE INDEX "employees_org_cd_idx" ON "employees"("org_cd");

-- CreateIndex
CREATE INDEX "employees_company_id_idx" ON "employees"("company_id");

-- CreateIndex
CREATE UNIQUE INDEX "employees_enter_cd_employee_id_key" ON "employees"("enter_cd", "employee_id");

-- CreateIndex
CREATE INDEX "attendances_enter_cd_sdate_idx" ON "attendances"("enter_cd", "sdate");

-- CreateIndex
CREATE UNIQUE INDEX "attendances_enter_cd_sabun_sdate_gnt_cd_key" ON "attendances"("enter_cd", "sabun", "sdate", "gnt_cd");

-- CreateIndex
CREATE UNIQUE INDEX "companies_enter_cd_company_cd_key" ON "companies"("enter_cd", "company_cd");

-- CreateIndex
CREATE INDEX "company_visits_enter_cd_visit_date_idx" ON "company_visits"("enter_cd", "visit_date");

-- CreateIndex
CREATE UNIQUE INDEX "manager_mappings_enter_cd_manager_sabun_company_id_key" ON "manager_mappings"("enter_cd", "manager_sabun", "company_id");

-- CreateIndex
CREATE INDEX "out_manages_enter_cd_start_date_idx" ON "out_manages"("enter_cd", "start_date");

-- CreateIndex
CREATE INDEX "infrastructures_enter_cd_infra_type_idx" ON "infrastructures"("enter_cd", "infra_type");

-- CreateIndex
CREATE UNIQUE INDEX "develop_staffs_enter_cd_staff_no_key" ON "develop_staffs"("enter_cd", "staff_no");

-- CreateIndex
CREATE INDEX "bulk_jobs_enter_cd_status_idx" ON "bulk_jobs"("enter_cd", "status");

-- CreateIndex
CREATE INDEX "bulk_jobs_created_by_idx" ON "bulk_jobs"("created_by");

-- CreateIndex
CREATE INDEX "file_uploads_related_table_related_id_idx" ON "file_uploads"("related_table", "related_id");

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendances" ADD CONSTRAINT "attendances_enter_cd_sabun_fkey" FOREIGN KEY ("enter_cd", "sabun") REFERENCES "users"("enter_cd", "sabun") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "company_visits" ADD CONSTRAINT "company_visits_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "manager_mappings" ADD CONSTRAINT "manager_mappings_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "out_manages" ADD CONSTRAINT "out_manages_enter_cd_sabun_fkey" FOREIGN KEY ("enter_cd", "sabun") REFERENCES "users"("enter_cd", "sabun") ON DELETE RESTRICT ON UPDATE CASCADE;
