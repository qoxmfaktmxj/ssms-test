import bcrypt from "bcrypt";

import { PrismaClient } from "@prisma/client";

import { resolveSeedPassword } from "@/lib/seed-password";

const prisma = new PrismaClient();

type SeedEmployee = {
  enterCd: string;
  employeeId: string;
  name: string;
  orgCd: string;
  orgNm: string;
  jikweeNm: string;
  status: "ACTIVE" | "INACTIVE" | "LEAVE";
  joinDate: Date;
  email: string;
  phone: string;
  companyId?: string;
};

function buildEmployees(
  enterCd: string,
  count: number,
  companyIds: string[],
): SeedEmployee[] {
  const orgs = [
    { orgCd: "ORG-HR", orgNm: "HR" },
    { orgCd: "ORG-ENG", orgNm: "Engineering" },
    { orgCd: "ORG-SALES", orgNm: "Sales" },
    { orgCd: "ORG-OPS", orgNm: "Operations" },
  ];
  const titles = ["Manager", "Senior", "Lead", "Associate"];

  return Array.from({ length: count }, (_, index) => {
    const org = orgs[index % orgs.length];
    const status =
      index % 19 === 0 ? "LEAVE" : index % 13 === 0 ? "INACTIVE" : "ACTIVE";

    return {
      enterCd,
      employeeId: `${enterCd}-${String(index + 1).padStart(5, "0")}`,
      name: `Employee ${index + 1}`,
      orgCd: org.orgCd,
      orgNm: org.orgNm,
      jikweeNm: titles[index % titles.length],
      status,
      joinDate: new Date(2020 + (index % 5), index % 12, (index % 28) + 1),
      email: `employee${index + 1}@${enterCd.toLowerCase()}.local`,
      phone: `010-${String(1000 + (index % 9000)).padStart(4, "0")}-${String(1000 + ((index * 7) % 9000)).padStart(4, "0")}`,
      companyId: companyIds[index % companyIds.length],
    };
  });
}

async function main() {
  const password = await bcrypt.hash(resolveSeedPassword(), 10);

  await prisma.auditLog.deleteMany();
  await prisma.bulkJob.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.outManage.deleteMany();
  await prisma.companyVisit.deleteMany();
  await prisma.managerMapping.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.company.deleteMany();
  await prisma.code.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.quickMenu.deleteMany();
  await prisma.userApproval.deleteMany();
  await prisma.infrastructure.deleteMany();
  await prisma.developStaff.deleteMany();
  await prisma.fileUpload.deleteMany();

  const enterprises = [
    { enterCd: "ENT01", name: "Main Enterprise" },
    { enterCd: "ENT02", name: "Secondary Enterprise" },
  ];

  for (const enterprise of enterprises) {
    await prisma.organization.createMany({
      data: [
        { enterCd: enterprise.enterCd, orgCd: "ORG-HR", orgNm: "HR", sortOrder: 1 },
        { enterCd: enterprise.enterCd, orgCd: "ORG-ENG", orgNm: "Engineering", sortOrder: 2 },
        { enterCd: enterprise.enterCd, orgCd: "ORG-SALES", orgNm: "Sales", sortOrder: 3 },
        { enterCd: enterprise.enterCd, orgCd: "ORG-OPS", orgNm: "Operations", sortOrder: 4 },
      ],
    });

    await prisma.company.createMany({
      data: [
        {
          enterCd: enterprise.enterCd,
          companyCd: `${enterprise.enterCd}-C01`,
          companyNm: `${enterprise.name} Holdings`,
          ceoNm: "Kim CEO",
          phone: "02-1234-1000",
          useYn: "Y",
        },
        {
          enterCd: enterprise.enterCd,
          companyCd: `${enterprise.enterCd}-C02`,
          companyNm: `${enterprise.name} Labs`,
          ceoNm: "Lee CEO",
          phone: "02-1234-2000",
          useYn: "Y",
        },
      ],
    });

    const companies = await prisma.company.findMany({
      where: { enterCd: enterprise.enterCd },
      select: { id: true },
      orderBy: { companyCd: "asc" },
    });

    await prisma.user.createMany({
      data: [
        {
          enterCd: enterprise.enterCd,
          sabun: "admin",
          password,
          name: `${enterprise.name} Admin`,
          orgCd: "ORG-HR",
          orgNm: "HR",
          roleCd: "ADMIN",
          useYn: "Y",
          createdBy: "seed",
        },
        {
          enterCd: enterprise.enterCd,
          sabun: "operator",
          password,
          name: `${enterprise.name} Operator`,
          orgCd: "ORG-OPS",
          orgNm: "Operations",
          roleCd: "USER",
          useYn: "Y",
          createdBy: "seed",
        },
      ],
    });

    const employeeTarget = enterprise.enterCd === "ENT01" ? 10000 : 500;
    const employees = buildEmployees(
      enterprise.enterCd,
      employeeTarget,
      companies.map((company: { id: string }) => company.id),
    );

    const chunkSize = 1000;
    for (let index = 0; index < employees.length; index += chunkSize) {
      await prisma.employee.createMany({
        data: employees.slice(index, index + chunkSize),
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
