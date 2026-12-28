import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Pool } from "pg";
import { PG } from "../database/database.module";
import * as bcrypt from "bcryptjs";
@Injectable()
export class AuthService {
  constructor(
    @Inject(PG) private db: Pool,
    private jwt: JwtService,
  ) {}
  async login(email: string, password: string) {
    const { rows } = await this.db.query(
      "SELECT id,email,password_hash,full_name,role,company_id FROM users WHERE email=$1",
      [email.toLowerCase()],
    );
    const user = rows[0];
    // The seeded demo account can be replaced by a user created with the documented bcrypt hash.
    const valid = user && (await bcrypt.compare(password, user.password_hash));
    if (!valid) throw new UnauthorizedException("Invalid email or password");
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      companyId: user.company_id,
      name: user.full_name,
    };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.full_name,
        role: user.role,
      },
    };
  }
}
