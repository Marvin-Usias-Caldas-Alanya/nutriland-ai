import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";

import { listProfilesForAdmin, setEmployeeRole } from "../admin-service.ts";

export function AdminCustomersPage() {
  const queryClient = useQueryClient();
  const profiles = useQuery({ queryKey: ["profiles"], queryFn: listProfilesForAdmin });
  const role = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => setEmployeeRole(id, active),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profiles"] }),
  });

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Clientes y usuarios</h1>
      <p className="text-sm text-muted-foreground">
        El rol de administrador no se asigna desde esta pantalla. Debe quedar al menos un
        administrador activo.
      </p>
      <ul className="grid gap-2">
        {profiles.data?.map((profile) => {
          const activeEmployee = profile.user_roles.some(
            (assignment) => assignment.revoked_at === null && assignment.roles?.code === "employee",
          );
          return (
            <li
              key={profile.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
            >
              <div>
                <p className="font-medium">{profile.full_name || "Sin nombre"}</p>
                <p className="text-sm text-muted-foreground">
                  {profile.user_roles
                    .filter((assignment) => assignment.revoked_at === null)
                    .map((assignment) => assignment.roles?.code)
                    .filter(Boolean)
                    .join(", ") || "sin rol"}
                </p>
              </div>
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-2 text-sm"
                onClick={() => role.mutate({ id: profile.id, active: !activeEmployee })}
              >
                {activeEmployee ? "Retirar rol de empleado" : "Asignar rol de empleado"}
              </button>
            </li>
          );
        })}
      </ul>
      {role.isError ? <p role="status">{commerceMessage(role.error)}</p> : null}
    </section>
  );
}
