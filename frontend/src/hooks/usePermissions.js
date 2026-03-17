import { useAuth } from '../context/AuthContext';

/**
 * Permission mapping matching the database role_permissions table.
 * admin  → all permissions
 * editor → upload, download, edit
 * viewer → download only
 */
const ROLE_PERMISSIONS = {
    admin:  ['upload', 'download', 'delete', 'edit', 'manage_users', 'manage_folders', 'view_logs'],
    editor: ['upload', 'download', 'edit'],
    viewer: ['download'],
};

export function usePermissions() {
    const { user } = useAuth();
    const roleName = user?.role_name || 'viewer';
    const permissions = ROLE_PERMISSIONS[roleName] || ROLE_PERMISSIONS.viewer;

    return {
        can: (permission) => permissions.includes(permission),
        canAny: (...perms) => perms.some((p) => permissions.includes(p)),
        isAdmin: roleName === 'admin',
        isEditor: roleName === 'editor',
        isViewer: roleName === 'viewer',
        roleName,
    };
}
