import { useAppSelector } from "@/stores/hooks";

export function usePermission() {
    const user = useAppSelector(state => state.auth.user);
    const permissions = user?.permissions ?? [];
    const roles = user?.roles ?? [];
    const isAdmin = roles.includes('ADMIN');

    const can = (permission: string) => {
        if (isAdmin) return true;
        return permissions.includes(permission);
    };

    const canAny = (required: string[]) => {
        if (isAdmin) return true;
        return required.some((permission) =>
            permissions.includes(permission),
        );
    };

    const canAll = (required: string[]) => {
        if (isAdmin) return true;
        return required.every((permission) =>
            permissions.includes(permission),
        );
    };

    return {
        can,
        canAny,
        canAll,
        isAdmin,
    };
}