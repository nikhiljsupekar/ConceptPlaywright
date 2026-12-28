import * as path from 'path';

export const ROLES = ['admin', 'manager', 'employee'] as const;
export type Role = (typeof ROLES)[number];

// in CI the passwords come from repository secrets; the fallbacks are for practice only
export const password = (role: Role) => process.env[`${role.toUpperCase()}_PASSWORD`] || `${role}123`;

// one saved session per role (.auth/ is in .gitignore)
export const authFile = (role: Role) => path.join(__dirname, '..', '.auth', `${role}.json`);
