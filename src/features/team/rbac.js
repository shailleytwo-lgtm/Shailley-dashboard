/**
 * Role-based UI permissions for Shailley Studio
 */
export const ROLE_PERMISSIONS = {
  'Super Admin': {
    canManageFinance: true,
    canManageTeam: true,
    canDeleteRecords: true,
    canEditSettings: true,
    canManageProjects: true,
    canManageLeads: true,
  },
  Admin: {
    canManageFinance: true,
    canManageTeam: true,
    canDeleteRecords: true,
    canEditSettings: true,
    canManageProjects: true,
    canManageLeads: true,
  },
  'Project Manager': {
    canManageFinance: false,
    canManageTeam: false,
    canDeleteRecords: false,
    canEditSettings: false,
    canManageProjects: true,
    canManageLeads: true,
  },
  Designer: {
    canManageFinance: false,
    canManageTeam: false,
    canDeleteRecords: false,
    canEditSettings: false,
    canManageProjects: true,
    canManageLeads: false,
  },
  Developer: {
    canManageFinance: false,
    canManageTeam: false,
    canDeleteRecords: false,
    canEditSettings: false,
    canManageProjects: true,
    canManageLeads: false,
  },
  'Marketing Executive': {
    canManageFinance: false,
    canManageTeam: false,
    canDeleteRecords: false,
    canEditSettings: false,
    canManageProjects: false,
    canManageLeads: true,
  },
  Employee: {
    canManageFinance: false,
    canManageTeam: false,
    canDeleteRecords: false,
    canEditSettings: false,
    canManageProjects: false,
    canManageLeads: false,
  },
}

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.Employee
}
