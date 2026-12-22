import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

export type MatchResult = { companyId: string; contactId: string | null };

// Mail from these domains says nothing about which account a thread belongs to.
const GENERIC_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "rediffmail.com",
]);

const domainOf = (address: string) => address.split("@")[1]?.toLowerCase() ?? "";

@Injectable()
export class MailMatchService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Decide which account and contact a message belongs to.
   *
   * An exact contact email wins. Failing that, a non-generic sender domain is
   * matched against company websites. If neither resolves, the message is left
   * unmatched: filing a customer's mail under the wrong account is worse than
   * not filing it at all.
   */
  async match(participants: string[], mailboxAddress: string): Promise<MatchResult | null> {
    const candidates = [
      ...new Set(
        participants
          .map((item) => item?.trim().toLowerCase())
          .filter((item): item is string => Boolean(item))
          .filter((item) => item !== mailboxAddress.toLowerCase()),
      ),
    ];
    if (!candidates.length) return null;

    const contact = await this.prisma.contact.findFirst({
      where: { email: { in: candidates, mode: "insensitive" }, companyId: { not: null } },
      select: { id: true, companyId: true },
    });
    if (contact?.companyId)
      return { companyId: contact.companyId, contactId: contact.id };

    const domains = [
      ...new Set(candidates.map(domainOf).filter((item) => item && !GENERIC_DOMAINS.has(item))),
    ];
    if (!domains.length) return null;

    // A contact already on the account is the strongest domain signal.
    const sibling = await this.prisma.contact.findFirst({
      where: {
        companyId: { not: null },
        OR: domains.map((domain) => ({
          email: { endsWith: `@${domain}`, mode: "insensitive" as const },
        })),
      },
      select: { companyId: true },
    });
    if (sibling?.companyId)
      return { companyId: sibling.companyId, contactId: null };

    const company = await this.prisma.company.findFirst({
      where: {
        isArchived: false,
        OR: domains.map((domain) => ({
          website: { contains: domain, mode: "insensitive" as const },
        })),
      },
      select: { id: true },
    });
    return company ? { companyId: company.id, contactId: null } : null;
  }
}
