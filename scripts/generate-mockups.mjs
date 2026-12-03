import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const W = 1440;
const H = 900;
const font = "Segoe UI, Helvetica Neue, sans-serif";

const c = {
  bg: "#f4f7f4",
  ink: "#1c3328",
  muted: "#5d7368",
  line: "#d5e2da",
  card: "#ffffff",
  soft: "#e7f2eb",
  primary: "#1f6b45",
  primaryInk: "#f4faf6",
  side: "#12382c",
  sideInk: "#d7ebe1",
  warn: "#8a5a12",
  warnBg: "#fbf3e4",
  danger: "#8d3b32",
};

const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const screens = [
  {
    id: "MK-001",
    file: "01-publico/MK-001.svg",
    actor: "Visitante",
    route: "/",
    title: "Portada",
    nav: "público",
  },
  {
    id: "MK-002",
    file: "01-publico/MK-002.svg",
    actor: "Visitante",
    route: "/catalogo",
    title: "Catálogo",
    nav: "público",
  },
  {
    id: "MK-003",
    file: "01-publico/MK-003.svg",
    actor: "Visitante",
    route: "/catalogo/:slug",
    title: "Detalle de producto",
    nav: "público",
  },
  {
    id: "MK-004",
    file: "02-autenticacion/MK-004.svg",
    actor: "Visitante",
    route: "/iniciar-sesion",
    title: "Ingresar",
    nav: "auth",
  },
  {
    id: "MK-005",
    file: "02-autenticacion/MK-005.svg",
    actor: "Visitante",
    route: "/registro",
    title: "Crear cuenta",
    nav: "auth",
  },
  {
    id: "MK-006",
    file: "02-autenticacion/MK-006.svg",
    actor: "Visitante",
    route: "/recuperar-contrasena",
    title: "Recuperar contraseña",
    nav: "auth",
  },
  {
    id: "MK-007",
    file: "02-autenticacion/MK-007.svg",
    actor: "Visitante",
    route: "/actualizar-contrasena",
    title: "Nueva contraseña",
    nav: "auth",
  },
  {
    id: "MK-008",
    file: "03-cliente/MK-008.svg",
    actor: "Cliente",
    route: "/cliente",
    title: "Espacio del cliente",
    nav: "cliente",
  },
  {
    id: "MK-009",
    file: "03-cliente/MK-009.svg",
    actor: "Cliente",
    route: "/carrito",
    title: "Carrito",
    nav: "cliente",
  },
  {
    id: "MK-010",
    file: "03-cliente/MK-010.svg",
    actor: "Cliente",
    route: "/cliente/pedidos",
    title: "Pedidos",
    nav: "cliente",
  },
  {
    id: "MK-011",
    file: "03-cliente/MK-011.svg",
    actor: "Autenticado",
    route: "/cuenta",
    title: "Perfil",
    nav: "cliente",
  },
  {
    id: "MK-012",
    file: "03-cliente/MK-012.svg",
    actor: "Cliente",
    route: "/cliente/asistente",
    title: "Asistente comercial",
    nav: "cliente",
  },
  {
    id: "MK-013",
    file: "04-empleado/MK-013.svg",
    actor: "Empleado",
    route: "/equipo",
    title: "Operación de tienda",
    nav: "equipo",
  },
  {
    id: "MK-014",
    file: "04-empleado/MK-014.svg",
    actor: "Empleado",
    route: "/equipo/inventario",
    title: "Inventario",
    nav: "equipo",
  },
  {
    id: "MK-015",
    file: "04-empleado/MK-015.svg",
    actor: "Empleado",
    route: "/equipo/pedidos",
    title: "Pedidos",
    nav: "equipo",
  },
  {
    id: "MK-016",
    file: "04-empleado/MK-016.svg",
    actor: "Empleado",
    route: "/equipo/bandeja",
    title: "Bandeja",
    nav: "equipo",
  },
  {
    id: "MK-017",
    file: "05-administrador/MK-017.svg",
    actor: "Administrador",
    route: "/admin",
    title: "Resumen comercial",
    nav: "admin",
  },
  {
    id: "MK-018",
    file: "05-administrador/MK-018.svg",
    actor: "Administrador",
    route: "/admin/productos",
    title: "Productos",
    nav: "admin",
  },
  {
    id: "MK-019",
    file: "05-administrador/MK-019.svg",
    actor: "Administrador",
    route: "/admin/inventario",
    title: "Inventario",
    nav: "admin",
  },
  {
    id: "MK-020",
    file: "05-administrador/MK-020.svg",
    actor: "Administrador",
    route: "/admin/pedidos",
    title: "Pedidos",
    nav: "admin",
  },
  {
    id: "MK-021",
    file: "05-administrador/MK-021.svg",
    actor: "Administrador",
    route: "/admin/ventas",
    title: "Ventas",
    nav: "admin",
  },
  {
    id: "MK-022",
    file: "05-administrador/MK-022.svg",
    actor: "Administrador",
    route: "/admin/promociones",
    title: "Promociones",
    nav: "admin",
  },
  {
    id: "MK-023",
    file: "05-administrador/MK-023.svg",
    actor: "Administrador",
    route: "/admin/clientes",
    title: "Clientes y usuarios",
    nav: "admin",
  },
  {
    id: "MK-024",
    file: "05-administrador/MK-024.svg",
    actor: "Administrador",
    route: "/admin/conocimiento",
    title: "Conocimiento empresarial",
    nav: "admin",
  },
  {
    id: "MK-025",
    file: "05-administrador/MK-025.svg",
    actor: "Administrador",
    route: "/admin/contenido",
    title: "Contenido comercial",
    nav: "admin",
  },
  {
    id: "MK-026",
    file: "05-administrador/MK-026.svg",
    actor: "Administrador",
    route: "/admin/calendario",
    title: "Calendario de contenido",
    nav: "admin",
  },
  {
    id: "MK-027",
    file: "05-administrador/MK-027.svg",
    actor: "Administrador",
    route: "/admin/consulta",
    title: "Consulta administrativa",
    nav: "admin",
  },
  {
    id: "MK-028",
    file: "05-administrador/MK-028.svg",
    actor: "Administrador",
    route: "/admin/supervision",
    title: "Supervisión",
    nav: "admin",
  },
  {
    id: "MK-029",
    file: "05-administrador/MK-029.svg",
    actor: "Administrador",
    route: "/admin/diagnostico",
    title: "Diagnóstico",
    nav: "admin",
  },
];

const sideItems = {
  equipo: ["Operación", "Pedidos", "Inventario", "Bandeja"],
  admin: [
    "Resumen",
    "Productos",
    "Inventario",
    "Pedidos",
    "Ventas",
    "Promociones",
    "Clientes",
    "Conocimiento",
    "Contenido",
    "Calendario",
    "Consulta",
    "Supervisión",
    "Diagnóstico",
  ],
};

function chrome(screen) {
  const parts = [];
  parts.push(`<rect width="${W}" height="${H}" fill="${c.bg}"/>`);
  if (screen.nav === "equipo" || screen.nav === "admin") {
    parts.push(`<rect width="248" height="${H}" fill="${c.side}"/>`);
    parts.push(
      `<text x="28" y="42" fill="${c.primaryInk}" font-size="18" font-family="${font}" font-weight="700">Nutriland AI</text>`,
    );
    parts.push(
      `<text x="28" y="64" fill="${c.sideInk}" font-size="12" font-family="${font}">${esc(screen.actor)}</text>`,
    );
    sideItems[screen.nav].forEach((item, index) => {
      const y = 108 + index * 36;
      const active =
        screen.title.startsWith(item) || (item === "Resumen" && screen.title.startsWith("Resumen"));
      if (active)
        parts.push(`<rect x="16" y="${y - 22}" width="216" height="32" rx="8" fill="#1f6b45"/>`);
      parts.push(
        `<text x="32" y="${y}" fill="${active ? c.primaryInk : c.sideInk}" font-size="14" font-family="${font}">${esc(item)}</text>`,
      );
    });
    return { svg: parts.join(""), x: 280, y: 36, width: 1128 };
  }
  parts.push(`<rect width="${W}" height="76" fill="${c.card}"/>`);
  parts.push(`<line x1="0" y1="76" x2="${W}" y2="76" stroke="${c.line}"/>`);
  parts.push(`<circle cx="40" cy="38" r="14" fill="${c.primary}"/>`);
  parts.push(
    `<text x="64" y="44" fill="${c.ink}" font-size="20" font-family="${font}" font-weight="700">Nutriland AI</text>`,
  );
  const links =
    screen.nav === "cliente"
      ? ["Catálogo", "Carrito", "Pedidos", "Asistente", "Cuenta"]
      : ["Catálogo", "Ingresar"];
  links.forEach((link, index) => {
    parts.push(
      `<text x="${280 + index * 120}" y="44" fill="${c.muted}" font-size="15" font-family="${font}">${esc(link)}</text>`,
    );
  });
  parts.push(`<rect x="1248" y="20" width="156" height="36" rx="18" fill="${c.primary}"/>`);
  parts.push(
    `<text x="1326" y="43" text-anchor="middle" fill="${c.primaryInk}" font-size="14" font-family="${font}">${screen.nav === "cliente" ? "Cerrar sesión" : "Ingresar"}</text>`,
  );
  return { svg: parts.join(""), x: 48, y: 112, width: 1344 };
}

function heading(frame, screen) {
  return `<text x="${frame.x}" y="${frame.y}" fill="${c.ink}" font-size="28" font-family="${font}" font-weight="700">${esc(screen.title)}</text>
<text x="${frame.x}" y="${frame.y + 26}" fill="${c.muted}" font-size="14" font-family="${font}">${esc(screen.actor)} · ${esc(screen.route)}</text>`;
}

function card(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="${c.card}" stroke="${c.line}"/>`;
}

function button(x, y, w, label) {
  return `<rect x="${x}" y="${y}" width="${w}" height="40" rx="12" fill="${c.primary}"/>
<text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" fill="${c.primaryInk}" font-size="14" font-family="${font}">${esc(label)}</text>`;
}

function field(x, y, w, label) {
  return `<text x="${x}" y="${y}" fill="${c.muted}" font-size="13" font-family="${font}">${esc(label)}</text>
<rect x="${x}" y="${y + 8}" width="${w}" height="42" rx="10" fill="${c.card}" stroke="${c.line}"/>`;
}

function table(x, y, w, headers, rows) {
  const col = w / headers.length;
  let svg = card(x, y, w, 56 + rows.length * 42);
  headers.forEach((header, index) => {
    svg += `<text x="${x + 16 + index * col}" y="${y + 32}" fill="${c.muted}" font-size="13" font-family="${font}">${esc(header)}</text>`;
  });
  rows.forEach((row, rowIndex) => {
    const yy = y + 72 + rowIndex * 42;
    svg += `<line x1="${x + 16}" y1="${yy - 24}" x2="${x + w - 16}" y2="${yy - 24}" stroke="${c.line}"/>`;
    row.forEach((cell, index) => {
      svg += `<text x="${x + 16 + index * col}" y="${yy}" fill="${c.ink}" font-size="14" font-family="${font}">${esc(cell)}</text>`;
    });
  });
  return svg;
}

function productCards() {
  const items = [
    ["Creatina micronizada 300 g", "S/ 149", "Existencia no registrada"],
    ["Proteína de suero 2 lb", "S/ 189", "Existencia no registrada"],
    ["Aminoácidos 300 g", "S/ 99", "Existencia no registrada"],
  ];
  return items
    .map((item, index) => {
      const x = 48 + index * 440;
      return `${card(x, 250, 412, 280)}
<rect x="${x + 20}" y="274" width="372" height="120" rx="12" fill="${c.soft}"/>
<text x="${x + 206}" y="342" text-anchor="middle" fill="${c.muted}" font-size="13" font-family="${font}">Fotografía del catálogo</text>
<text x="${x + 20}" y="422" fill="${c.ink}" font-size="16" font-family="${font}">${esc(item[0])}</text>
<text x="${x + 20}" y="450" fill="${c.primary}" font-size="18" font-family="${font}" font-weight="700">${esc(item[1])}</text>
<text x="${x + 20}" y="478" fill="${c.warn}" font-size="13" font-family="${font}">${esc(item[2])}</text>`;
    })
    .join("");
}

function body(screen, frame) {
  const x = frame.x;
  const y = frame.y + 56;
  const w = frame.width;
  if (screen.id === "MK-001") {
    return `<text x="48" y="150" fill="${c.ink}" font-size="40" font-family="${font}" font-weight="700">Suplementos de Nutriland Sport</text>
<text x="48" y="186" fill="${c.muted}" font-size="16" font-family="${font}">Consulta el catálogo publicado. El precio visible no confirma existencias.</text>
${field(48, 214, 760, "Buscar producto")}
${button(824, 222, 180, "Buscar")}
${productCards()}`;
  }
  if (screen.id === "MK-002") {
    return `${heading(frame, screen)}
${field(x, y, 360, "Buscar")}
${field(x + 384, y, 240, "Categoría")}
<text x="${x + 400}" y="${y + 34}" fill="${c.ink}" font-size="14" font-family="${font}">Todas</text>
${field(x + 648, y, 240, "Marca")}
<text x="${x + 664}" y="${y + 34}" fill="${c.ink}" font-size="14" font-family="${font}">Todas</text>
${button(x + 912, y + 8, 160, "Aplicar")}
<rect x="${x}" y="${y + 78}" width="${w}" height="42" rx="10" fill="${c.warnBg}"/>
<text x="${x + 16}" y="${y + 104}" fill="${c.warn}" font-size="14" font-family="${font}">Si las categorías no cargan, la búsqueda sigue disponible.</text>
${table(
  x,
  y + 140,
  w,
  ["Producto", "Marca", "Precio", "Existencia"],
  [
    ["Creatina micronizada 300 g", "BPI Sports", "S/ 149", "No registrada"],
    ["Creatina micronizada 1000 g", "BPI Sports", "S/ 309", "No registrada"],
    ["Whey protein 2 lb", "Publicada", "S/ 189", "No registrada"],
  ],
)}`;
  }
  if (screen.id === "MK-003") {
    return `${heading(frame, screen)}
${card(x, y, 520, 520)}
<rect x="${x + 24}" y="${y + 24}" width="472" height="300" rx="12" fill="${c.soft}"/>
<text x="${x + 260}" y="${y + 180}" text-anchor="middle" fill="${c.muted}" font-family="${font}" font-size="14">Imagen principal</text>
${card(x + 552, y, 760, 520)}
<text x="${x + 584}" y="${y + 56}" fill="${c.ink}" font-size="28" font-family="${font}" font-weight="700">Creatina micronizada 300 g</text>
<text x="${x + 584}" y="${y + 92}" fill="${c.muted}" font-size="16" font-family="${font}">BPI Sports · Suplementos</text>
<text x="${x + 584}" y="${y + 150}" fill="${c.primary}" font-size="32" font-family="${font}" font-weight="700">S/ 149</text>
<text x="${x + 584}" y="${y + 182}" fill="${c.muted}" font-size="14" font-family="${font}">Precio regular S/ 169</text>
<rect x="${x + 584}" y="${y + 210}" width="420" height="44" rx="10" fill="${c.warnBg}"/>
<text x="${x + 604}" y="${y + 238}" fill="${c.warn}" font-size="15" font-family="${font}">Existencia no registrada</text>
${button(x + 584, y + 280, 220, "Agregar al carrito")}`;
  }
  if (
    screen.id === "MK-004" ||
    screen.id === "MK-005" ||
    screen.id === "MK-006" ||
    screen.id === "MK-007"
  ) {
    const fields = {
      "MK-004": ["Correo", "Contraseña"],
      "MK-005": ["Nombre", "Correo", "Contraseña"],
      "MK-006": ["Correo"],
      "MK-007": ["Nueva contraseña", "Confirmar contraseña"],
    }[screen.id];
    const action = {
      "MK-004": "Ingresar",
      "MK-005": "Crear cuenta",
      "MK-006": "Enviar enlace",
      "MK-007": "Actualizar contraseña",
    }[screen.id];
    let svg = `${card(470, 150, 500, 560)}<text x="720" y="210" text-anchor="middle" fill="${c.ink}" font-size="28" font-family="${font}" font-weight="700">${esc(screen.title)}</text>`;
    fields.forEach((label, index) => {
      svg += field(518, 250 + index * 84, 404, label);
    });
    svg += button(518, 250 + fields.length * 84 + 12, 404, action);
    svg += `<text x="720" y="660" text-anchor="middle" fill="${c.muted}" font-size="13" font-family="${font}">El registro crea una cuenta de cliente. No elige rol.</text>`;
    return svg;
  }
  if (screen.id === "MK-008") {
    return `${heading(frame, screen)}
${card(x, y, 400, 150)}<text x="${x + 24}" y="${y + 48}" fill="${c.muted}" font-size="14" font-family="${font}">Pedidos propios</text><text x="${x + 24}" y="${y + 92}" fill="${c.ink}" font-size="28" font-family="${font}">Consultar</text>
${card(x + 424, y, 400, 150)}<text x="${x + 448}" y="${y + 48}" fill="${c.muted}" font-size="14" font-family="${font}">Asistente</text><text x="${x + 448}" y="${y + 92}" fill="${c.ink}" font-size="28" font-family="${font}">Conversar</text>
${card(x + 848, y, 448, 150)}<text x="${x + 872}" y="${y + 48}" fill="${c.muted}" font-size="14" font-family="${font}">Carrito</text><text x="${x + 872}" y="${y + 92}" fill="${c.ink}" font-size="28" font-family="${font}">Revisar</text>`;
  }
  if (screen.id === "MK-009") {
    return `${heading(frame, screen)}
${table(x, y, w, ["Producto", "Presentación", "Cantidad", "Precio"], [["Creatina micronizada", "300 g", "1", "S/ 149"]])}
${button(x + w - 240, y + 150, 240, "Confirmar pedido")}
<text x="${x}" y="${y + 220}" fill="${c.muted}" font-size="14" font-family="${font}">Confirmar crea el pedido. Preparar no agrega la línea dos veces.</text>`;
  }
  if (screen.id === "MK-010") {
    return `${heading(frame, screen)}
${table(x, y, w, ["Pedido", "Estado", "Total", "Origen"], [["Propio", "placed", "S/ 149", "Cliente"]])}
<text x="${x}" y="${y + 160}" fill="${c.muted}" font-size="14" font-family="${font}">Esta lista no muestra pedidos de otros clientes.</text>`;
  }
  if (screen.id === "MK-011") {
    return `${heading(frame, screen)}
${card(x, y, 640, 280)}
${field(x + 24, y + 24, 560, "Nombre")}
${field(x + 24, y + 100, 560, "Teléfono")}
${button(x + 24, y + 196, 200, "Guardar datos")}
<text x="${x + 680}" y="${y + 48}" fill="${c.ink}" font-size="16" font-family="${font}">El rol no se edita en esta pantalla.</text>`;
  }
  if (screen.id === "MK-012") {
    return `${heading(frame, screen)}
${card(x, y, 860, 520)}
<text x="${x + 24}" y="${y + 40}" fill="${c.muted}" font-size="13" font-family="${font}">Cliente</text>
<text x="${x + 24}" y="${y + 68}" fill="${c.ink}" font-size="15" font-family="${font}">¿Cuánto cuesta la creatina de 300 g?</text>
<rect x="${x + 24}" y="${y + 92}" width="760" height="92" rx="12" fill="${c.soft}"/>
<text x="${x + 40}" y="${y + 124}" fill="${c.ink}" font-size="15" font-family="${font}">La creatina de 300 g está a 149 soles.</text>
<text x="${x + 40}" y="${y + 152}" fill="${c.warn}" font-size="14" font-family="${font}">La existencia no está confirmada.</text>
${field(x + 24, y + 430, 620, "Mensaje")}
${button(x + 660, y + 438, 170, "Enviar")}
${card(x + 884, y, 412, 220)}
<text x="${x + 908}" y="${y + 40}" fill="${c.ink}" font-size="16" font-family="${font}">Atención humana</text>
<text x="${x + 908}" y="${y + 76}" fill="${c.muted}" font-size="14" font-family="${font}">Solicitar, obligatorio o adaptativo.</text>
${button(x + 908, y + 110, 240, "Hablar con una persona")}`;
  }
  if (screen.id === "MK-013") {
    return `${heading(frame, screen)}
${card(x, y, 520, 180)}<text x="${x + 24}" y="${y + 48}" fill="${c.ink}" font-size="20" font-family="${font}">Pedidos por atender</text><text x="${x + 24}" y="${y + 96}" fill="${c.muted}" font-size="15" font-family="${font}">Transición autorizada por el servidor.</text>
${card(x + 544, y, 520, 180)}<text x="${x + 568}" y="${y + 48}" fill="${c.ink}" font-size="20" font-family="${font}">Venta de mostrador</text><text x="${x + 568}" y="${y + 96}" fill="${c.muted}" font-size="15" font-family="${font}">Misma ruta. No es una pantalla aparte.</text>`;
  }
  if (screen.id === "MK-014" || screen.id === "MK-019") {
    return `${heading(frame, screen)}
${table(
  x,
  y,
  w,
  ["Variante", "Saldo", "Estado", "Lote"],
  [
    ["Creatina 300 g", "Sin conteo", "unknown", "No registrado"],
    ["Fixture de prueba", "4", "Conocido", "Excluido del resumen"],
  ],
)}`;
  }
  if (screen.id === "MK-015" || screen.id === "MK-020") {
    return `${heading(frame, screen)}
${table(x, y, w, ["Pedido", "Cliente", "Estado", "Acción"], [["Referencia", "Propio del permiso", "placed", "Cumplir o cancelar"]])}`;
  }
  if (screen.id === "MK-016") {
    return `${heading(frame, screen)}
${card(x, y, 320, 460)}
<text x="${x + 20}" y="${y + 36}" fill="${c.ink}" font-size="16" font-family="${font}">Cola</text>
<text x="${x + 20}" y="${y + 72}" fill="${c.muted}" font-size="14" font-family="${font}">Solicitado</text>
<text x="${x + 20}" y="${y + 104}" fill="${c.primary}" font-size="14" font-family="${font}">Asignado</text>
${card(x + 344, y, 430, 460)}
<text x="${x + 368}" y="${y + 36}" fill="${c.ink}" font-size="16" font-family="${font}">Conversación</text>
<text x="${x + 368}" y="${y + 76}" fill="${c.muted}" font-size="14" font-family="${font}">HUMAN_ACTIVE bloquea la respuesta autónoma.</text>
${button(x + 368, y + 110, 180, "Resolver")}
${card(x + 798, y, 330, 460)}
<text x="${x + 822}" y="${y + 36}" fill="${c.ink}" font-size="16" font-family="${font}">Copiloto privado</text>
<text x="${x + 822}" y="${y + 76}" fill="${c.muted}" font-size="14" font-family="${font}">El cliente no ve esta sugerencia.</text>`;
  }
  if (screen.id === "MK-017") {
    return `${heading(frame, screen)}
${["237 publicados", "0 unidades conocidas", "S/ 0.00 ventas", "1 venta excluida"].map((item, index) => `${card(x + index * 276, y, 260, 110)}<text x="${x + 20 + index * 276}" y="${y + 64}" fill="${c.ink}" font-size="18" font-family="${font}">${esc(item)}</text>`).join("")}
${card(x, y + 136, 760, 280)}
<text x="${x + 24}" y="${y + 176}" fill="${c.ink}" font-size="16" font-family="${font}">Ventas del periodo</text>
<polyline points="${x + 40},${y + 360} ${x + 180},${y + 330} ${x + 320},${y + 340} ${x + 460},${y + 300} ${x + 620},${y + 310}" fill="none" stroke="${c.primary}" stroke-width="3"/>
${card(x + 784, y + 136, 344, 280)}
<text x="${x + 808}" y="${y + 176}" fill="${c.ink}" font-size="16" font-family="${font}">Límites vigentes</text>
<text x="${x + 808}" y="${y + 216}" fill="${c.muted}" font-size="14" font-family="${font}">Existencia no confirmada.</text>
<text x="${x + 808}" y="${y + 244}" fill="${c.muted}" font-size="14" font-family="${font}">Publicación manual.</text>
<text x="${x + 808}" y="${y + 272}" fill="${c.muted}" font-size="14" font-family="${font}">Gemini controlado.</text>`;
  }
  if (screen.id === "MK-018") {
    return `${heading(frame, screen)}
${table(
  x,
  y,
  w,
  ["Producto", "Estado", "Marca", "Slug"],
  [
    ["Creatina micronizada 300 g", "published", "BPI Sports", "creatine-micronized-300-g"],
    ["Fixture fase 06", "draft", "Prueba", "No público"],
  ],
)}`;
  }
  if (screen.id === "MK-021") {
    return `${heading(frame, screen)}
${button(x + w - 180, frame.y, 180, "Exportar CSV")}
${table(
  x,
  y + 20,
  w,
  ["Venta", "Origen", "Total", "Pago"],
  [
    ["Empresarial", "Operación", "S/ 0.00", "Sin verificados"],
    ["Fixture", "test", "Excluida", "No empresarial"],
  ],
)}`;
  }
  if (screen.id === "MK-022") {
    return `${heading(frame, screen)}
${table(x, y, w, ["Código", "Porcentaje", "Vigencia", "Estado"], [["Publicada", "Según registro", "Vigente", "published"]])}`;
  }
  if (screen.id === "MK-023") {
    return `${heading(frame, screen)}
${table(x, y, w, ["Persona", "Rol", "Estado", "Acción"], [["Cuenta autorizada", "customer", "Activa", "Sin cambiar rol propio"]])}
<text x="${x}" y="${y + 180}" fill="${c.muted}" font-size="14" font-family="${font}">Esta reconstrucción no incluye correos ni datos personales.</text>`;
  }
  if (screen.id === "MK-024") {
    return `${heading(frame, screen)}
${table(x, y, w, ["Documento", "Estado", "Búsqueda", "Embeddings"], [["Datos institucionales", "published", "Texto PostgreSQL", "No generados"]])}`;
  }
  if (screen.id === "MK-025") {
    return `${heading(frame, screen)}
${card(x, y, w, 220)}
<text x="${x + 24}" y="${y + 44}" fill="${c.ink}" font-size="18" font-family="${font}">Borrador para revisión humana</text>
<text x="${x + 24}" y="${y + 84}" fill="${c.muted}" font-size="15" font-family="${font}">El texto generado no se publica en una red desde esta pantalla.</text>
${button(x + 24, y + 120, 180, "Aprobar borrador")}
${button(x + 220, y + 120, 180, "Rechazar")}`;
  }
  if (screen.id === "MK-026") {
    return `${heading(frame, screen)}
${["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day, index) => `${card(x + (index % 7) * 156, y, 144, 120)}<text x="${x + 16 + (index % 7) * 156}" y="${y + 36}" fill="${c.muted}" font-size="13" font-family="${font}">${day}</text><text x="${x + 16 + (index % 7) * 156}" y="${y + 72}" fill="${c.ink}" font-size="14" font-family="${font}">${index === 1 ? "Borrador" : ""}</text>`).join("")}
<text x="${x}" y="${y + 170}" fill="${c.muted}" font-size="14" font-family="${font}">La publicación externa sigue siendo manual.</text>`;
  }
  if (screen.id === "MK-027") {
    return `${heading(frame, screen)}
${card(x, y, w, 300)}
<text x="${x + 24}" y="${y + 48}" fill="${c.muted}" font-size="14" font-family="${font}">Consulta</text>
<text x="${x + 24}" y="${y + 80}" fill="${c.ink}" font-size="16" font-family="${font}">¿Cuántos productos publicados y ventas empresariales hay?</text>
<text x="${x + 24}" y="${y + 130}" fill="${c.primary}" font-size="16" font-family="${font}">237 productos publicados. 0 ventas empresariales.</text>
${field(x + 24, y + 180, w - 220, "Pregunta")}
${button(x + w - 180, y + 188, 140, "Consultar")}`;
  }
  if (screen.id === "MK-028") {
    return `${heading(frame, screen)}
${field(x, y, 280, "Origen del evento")}
${button(x + w - 180, frame.y, 180, "Exportar CSV")}
${table(
  x,
  y + 70,
  w,
  ["Evento", "Origen", "Asistente", "Fecha"],
  [
    ["ai_response_generated", "test", "commercial", "Registrada"],
    ["handoff_requested", "test", "commercial", "Registrada"],
  ],
)}`;
  }
  if (screen.id === "MK-029") {
    return `${heading(frame, screen)}
${table(
  x,
  y,
  w,
  ["Componente", "Estado", "Observación"],
  [
    ["Frontend", "Publicado", "Vercel"],
    ["PostgreSQL", "RLS activo", "56 tablas públicas en el cierre"],
    ["assistant", "Desplegada", "Gemini gratuito"],
    ["Embeddings", "No usados", "Columna vector conservada"],
  ],
)}`;
  }
  return heading(frame, screen);
}

for (const screen of screens) {
  const frame = chrome(screen);
  const caption = `<text x="24" y="884" fill="${c.muted}" font-size="12" font-family="${font}">${esc(screen.id)} · Reconstrucción visual de la interfaz de v1.0.0. No es una captura ni un diseño anterior al desarrollo.</text>`;
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
${frame.svg}
${body(screen, frame)}
${caption}
</svg>
`;
  writeFileSync(join(root, "docs/14-diseno-ux-ui/mockups", screen.file), svg);
}

console.log(`mockups ${screens.length}`);
