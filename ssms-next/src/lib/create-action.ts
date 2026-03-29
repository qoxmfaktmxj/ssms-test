import { NextRequest, NextResponse } from "next/server";
import type { Session } from "next-auth";
import { ZodType } from "zod";

import { audit } from "@/lib/audit";
import { auth } from "@/lib/auth";
import { createScopedPrisma } from "@/lib/scoped-prisma";
import { getClientIp } from "@/lib/utils";
import type { ActionResult } from "@/types/action";

type CreateActionOptions<TInput, TOutput> = {
  schema: ZodType<TInput>;
  getInput?: (request: NextRequest) => Promise<unknown>;
  permission?: string | string[];
  audit?: {
    action: string;
    resource: string;
    getResourceIds?: (input: TInput, output: TOutput) => string[];
  };
  handler: (
    input: TInput,
    ctx: {
      request: NextRequest;
      session: Session;
      prisma: ReturnType<typeof createScopedPrisma>;
    },
  ) => Promise<TOutput>;
};

export function createAction<TInput, TOutput>({
  schema,
  getInput,
  permission,
  audit: auditConfig,
  handler,
}: CreateActionOptions<TInput, TOutput>) {
  return async (request: NextRequest) => {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json<ActionResult<TOutput>>(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Not authenticated",
          },
        },
        { status: 401 },
      );
    }

    if (permission) {
      const permissions = Array.isArray(permission) ? permission : [permission];
      if (!permissions.includes(session.user.roleCd)) {
        return NextResponse.json<ActionResult<TOutput>>(
          {
            success: false,
            error: {
              code: "FORBIDDEN",
              message: "Insufficient permissions",
            },
          },
          { status: 403 },
        );
      }
    }

    const rawInput = getInput
      ? await getInput(request)
      : request.method === "GET"
        ? Object.fromEntries(request.nextUrl.searchParams.entries())
        : await request.json();

    const parsed = schema.safeParse(rawInput);
    if (!parsed.success) {
      return NextResponse.json<ActionResult<TOutput>>(
        {
          success: false,
          error: {
            code: "VALIDATION",
            message: "Invalid input",
            details: parsed.error.flatten(),
          },
        },
        { status: 400 },
      );
    }

    const prisma = createScopedPrisma(session.user.enterCd, {
      userId: session.user.id,
      ipAddress: getClientIp(request.headers.get("x-forwarded-for")),
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    try {
      const data = await handler(parsed.data, {
        request,
        session: session as Session,
        prisma,
      });

      if (auditConfig) {
        await audit({
          enterCd: session.user.enterCd,
          userId: session.user.id,
          action: auditConfig.action,
          resource: auditConfig.resource,
          resourceIds: auditConfig.getResourceIds
            ? auditConfig.getResourceIds(parsed.data, data)
            : [],
          details: {
            method: request.method,
          },
          ipAddress: getClientIp(request.headers.get("x-forwarded-for")),
          userAgent: request.headers.get("user-agent") ?? undefined,
        });
      }

      return NextResponse.json<ActionResult<TOutput>>({
        success: true,
        data,
      });
    } catch (error) {
      return NextResponse.json<ActionResult<TOutput>>(
        {
          success: false,
          error: {
            code: "UNKNOWN",
            message:
              error instanceof Error ? error.message : "Unexpected server error",
          },
        },
        { status: 500 },
      );
    }
  };
}
