import { Injectable, ForbiddenException } from '@nestjs/common';
import { ReturnStatus } from '../enums/return-status.enum';
import { Role } from '../enums/role.enum';

interface TransitionRule {
  from: ReturnStatus;
  to: ReturnStatus;
  allowedRoles: Role[];
}

@Injectable()
export class StateMachineService {
  private readonly transitions: TransitionRule[] = [
    {
      from: ReturnStatus.SUBMITTED,
      to: ReturnStatus.RECEIVED,
      allowedRoles: [Role.WAREHOUSE, Role.ADMIN],
    },
    {
      from: ReturnStatus.SUBMITTED,
      to: ReturnStatus.REJECTED,
      allowedRoles: [Role.WAREHOUSE, Role.CUSTOMER_SERVICE, Role.ADMIN],
    },
    {
      from: ReturnStatus.RECEIVED,
      to: ReturnStatus.INSPECTED,
      allowedRoles: [Role.INSPECTOR, Role.ADMIN],
    },
    {
      from: ReturnStatus.INSPECTED,
      to: ReturnStatus.RESOLVED,
      allowedRoles: [Role.CUSTOMER_SERVICE, Role.ADMIN],
    },
    {
      from: ReturnStatus.RESOLVED,
      to: ReturnStatus.CLOSED,
      allowedRoles: [Role.CUSTOMER_SERVICE, Role.ADMIN],
    },
    {
      from: ReturnStatus.INSPECTED,
      to: ReturnStatus.REJECTED,
      allowedRoles: [Role.CUSTOMER_SERVICE, Role.ADMIN],
    },
  ];

  canTransition(
    currentStatus: ReturnStatus,
    targetStatus: ReturnStatus,
    userRole: Role,
  ): boolean {
    const rule = this.transitions.find(
      (t) => t.from === currentStatus && t.to === targetStatus,
    );
    if (!rule) {
      return false;
    }
    return rule.allowedRoles.includes(userRole) || userRole === Role.ADMIN;
  }

  validateTransition(
    currentStatus: ReturnStatus,
    targetStatus: ReturnStatus,
    userRole: Role,
  ): void {
    if (!this.canTransition(currentStatus, targetStatus, userRole)) {
      throw new ForbiddenException(
        `Cannot transition from ${currentStatus} to ${targetStatus} with role ${userRole}`,
      );
    }
  }

  getNextPossibleStates(currentStatus: ReturnStatus, userRole: Role): ReturnStatus[] {
    return this.transitions
      .filter(
        (t) =>
          t.from === currentStatus &&
          (t.allowedRoles.includes(userRole) || userRole === Role.ADMIN),
      )
      .map((t) => t.to);
  }
}
