import { Request, Response, NextFunction } from 'express';

/**
 * Enforces role-based permissions on a route.
 * @param requiredPermissions List of permissions required to access the endpoint.
 * @param logicalAnd If true, user must have ALL permissions. If false, user must have AT LEAST ONE.
 */
export function authorize(requiredPermissions: string[], logicalAnd = true) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        status: 'error',
        message: 'Unauthorized: Authentication is required',
      });
      return;
    }

    // 1. Super Admin bypass (has unrestricted rights)
    const isSuperAdmin = req.user.roles.some((role) => role.name === 'Super Admin');
    if (isSuperAdmin) {
      next();
      return;
    }

    // 2. Flatten and collect all user permissions
    const userPermissions = new Set<string>();
    req.user.roles.forEach((role) => {
      role.permissions.forEach((perm) => userPermissions.add(perm));
    });

    // 3. Perform permission matching
    let hasAccess = false;
    if (logicalAnd) {
      hasAccess = requiredPermissions.every((perm) => userPermissions.has(perm));
    } else {
      hasAccess = requiredPermissions.some((perm) => userPermissions.has(perm));
    }

    if (!hasAccess) {
      res.status(403).json({
        status: 'error',
        message: 'Forbidden: You do not have permission to access this resource',
        required: requiredPermissions,
      });
      return;
    }

    next();
  };
}
