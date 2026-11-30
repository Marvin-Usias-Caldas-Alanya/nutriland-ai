import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SalesChart({
  placed,
  fulfilled,
  cancelled,
}: {
  placed: number;
  fulfilled: number;
  cancelled: number;
}) {
  const data = [
    { estado: "Confirmados", pedidos: placed },
    { estado: "Vendidos", pedidos: fulfilled },
    { estado: "Cancelados", pedidos: cancelled },
  ];

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="estado" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="pedidos" fill="currentColor" radius={6} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
