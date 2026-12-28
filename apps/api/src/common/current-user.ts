import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
export const CurrentUser = createParamDecorator(
  async (_: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const header = req.headers.authorization as string | undefined;
    if (!header?.startsWith("Bearer "))
      throw new UnauthorizedException("Missing bearer token");
    const jwt = new JwtService({
      secret: process.env.JWT_SECRET || "dev-only-secret-change-me",
    });
    try {
      return await jwt.verifyAsync(header.slice(7));
    } catch {
      throw new UnauthorizedException("Invalid token");
    }
  },
);
