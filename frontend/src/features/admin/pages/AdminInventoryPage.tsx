import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { Button } from "@/components/ui/button.tsx";
import { TextField } from "@/components/ui/input.tsx";
import { useAuth } from "@/features/auth/use-auth.ts";

import { inventoryMovementSchema, listBalances, recordStockEntry } from "../admin-service.ts";
import { FixtureDataFilter } from "./FixtureDataFilter.tsx";

export function AdminInventoryPage() {
  const auth = useAuth();
  const [includeFixtures, setIncludeFixtures] = useState(false);
  const queryClient = useQueryClient();
  const balances = useQuery({
    queryKey: ["balances", includeFixtures],
    queryFn: () => listBalances(includeFixtures),
  });
  const form = useForm({
    resolver: zodResolver(inventoryMovementSchema),
    defaultValues: { variantId: "", quantity: 1, reason: "", reorderLevel: null },
  });
  const save = useMutation({
    mutationFn: recordStockEntry,
    onSuccess: () => {
      form.reset();
      void queryClient.invalidateQueries({ queryKey: ["balances"] });
    },
  });

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Inventario</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Los productos importados siguen con existencia desconocida hasta que se registre una
            entrada real. Las existencias de productos FIXTURE no se muestran como inventario de la
            tienda.
          </p>
        </div>
        {auth.roles.includes("administrator") ? (
          <FixtureDataFilter checked={includeFixtures} onChange={setIncludeFixtures} />
        ) : null}
      </div>
      <form
        className="grid gap-3 rounded-lg border border-border bg-card p-4"
        onSubmit={form.handleSubmit((values) => save.mutate(values))}
        noValidate
      >
        <TextField
          label="Identificador de variante"
          {...form.register("variantId")}
          error={form.formState.errors.variantId?.message}
        />
        <TextField
          label="Cantidad de entrada"
          type="number"
          step="1"
          {...form.register("quantity", { valueAsNumber: true })}
          error={form.formState.errors.quantity?.message}
        />
        <TextField
          label="Motivo"
          {...form.register("reason")}
          error={form.formState.errors.reason?.message}
        />
        <Button type="submit" disabled={save.isPending}>
          Registrar entrada
        </Button>
      </form>
      {save.isError ? <p role="status">{commerceMessage(save.error)}</p> : null}
      {save.isSuccess ? <p role="status">Entrada registrada.</p> : null}
      {balances.data?.length === 0 ? <p role="status">No hay existencias registradas.</p> : null}
      <ul className="grid gap-2">
        {balances.data?.map((balance) => (
          <li key={balance.id} className="rounded-lg border border-border p-3 text-sm">
            Variante {balance.variant_id} · {balance.quantity_on_hand} unidades
            {balance.reorder_level !== null ? ` · mínimo ${balance.reorder_level}` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
