import { Request } from "express";
import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export interface RequestContext {
	adminSecret?: string;
}

export interface RequestWithContext extends Request {
	context: RequestContext;
}

/**
 * NestJS decorator for accessing req.context added in @modules/admin.guard.ts
 */
export const RequestContext = createParamDecorator((data: unknown, ctx: ExecutionContext): RequestContext => {
	const request = ctx.switchToHttp().getRequest();
	return request.context;
});
