import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../docs/03-arquitectura/bpmn");
mkdirSync(dir, { recursive: true });

const processes = [
  {
    file: "atencion-asistida.bpmn",
    id: "AtencionAsistida",
    name: "Atención asistida por IA",
    note: "Proceso implementado técnicamente en el orquestador y la función assistant. No es el proceso empresarial AS-IS.",
    nodes: [
      ["start", "Start", "Consulta del cliente"],
      ["task", "Decide", "Decidir antes del modelo"],
      ["gateway", "Medico", "¿Consulta médica?"],
      ["task", "AvisoMedico", "Responder límite de salud"],
      ["task", "Herramienta", "Ejecutar herramienta permitida"],
      ["gateway", "Existencia", "¿Existencia desconocida?"],
      ["task", "Aviso", "Añadir aviso determinista"],
      ["end", "End", "Respuesta al cliente"],
    ],
    flows: [
      ["Start", "Decide"],
      ["Decide", "Medico"],
      ["Medico", "AvisoMedico", "Sí"],
      ["Medico", "Herramienta", "No"],
      ["AvisoMedico", "End"],
      ["Herramienta", "Existencia"],
      ["Existencia", "Aviso", "Desconocida"],
      ["Existencia", "End", "Confirmada o ausente"],
      ["Aviso", "End"],
    ],
  },
  {
    file: "transferencia-vendedor.bpmn",
    id: "TransferenciaVendedor",
    name: "Transferencia a vendedor humano",
    note: "Proceso implementado técnicamente. Cubre handoff solicitado, obligatorio y adaptativo con la misma transición. No agrega modalidades.",
    nodes: [
      ["start", "Start", "Solicitud o regla"],
      ["task", "Cola", "Dejar la conversación en cola"],
      ["task", "Asigna", "Asignar a un vendedor"],
      ["task", "Humano", "Atender en HUMAN_ACTIVE"],
      ["task", "Copiloto", "Registrar sugerencia privada"],
      ["gateway", "Cierra", "¿Se resuelve?"],
      ["task", "Devuelve", "Devolver el control a la IA"],
      ["end", "End", "Conversación resuelta o reanudada"],
    ],
    flows: [
      ["Start", "Cola"],
      ["Cola", "Asigna"],
      ["Asigna", "Humano"],
      ["Humano", "Copiloto"],
      ["Copiloto", "Cierra"],
      ["Cierra", "Devuelve", "Sí"],
      ["Cierra", "Humano", "No"],
      ["Devuelve", "End"],
    ],
  },
  {
    file: "gestion-pedidos.bpmn",
    id: "GestionPedidos",
    name: "Gestión de pedidos",
    note: "Proceso implementado técnicamente en carrito, pedido y transiciones de servidor.",
    nodes: [
      ["start", "Start", "Carrito del cliente"],
      ["task", "Confirma", "Confirmar la operación"],
      ["task", "Pedido", "Registrar el pedido"],
      ["gateway", "Decision", "¿Cumplir o cancelar?"],
      ["task", "Cumple", "Cumplir"],
      ["task", "Cancela", "Cancelar"],
      ["end", "End", "Pedido cerrado"],
    ],
    flows: [
      ["Start", "Confirma"],
      ["Confirma", "Pedido"],
      ["Pedido", "Decision"],
      ["Decision", "Cumple", "Cumplir"],
      ["Decision", "Cancela", "Cancelar"],
      ["Cumple", "End"],
      ["Cancela", "End"],
    ],
  },
  {
    file: "gestion-ventas.bpmn",
    id: "GestionVentas",
    name: "Gestión de ventas",
    note: "Proceso implementado técnicamente. El cliente informa un pago y no lo verifica.",
    nodes: [
      ["start", "Start", "Pedido cumplido o mostrador"],
      ["task", "Venta", "Registrar la venta"],
      ["task", "Pago", "Informar el pago"],
      ["gateway", "Verifica", "¿Personal autorizado?"],
      ["task", "Ok", "Verificar el pago"],
      ["end", "End", "Pago pendiente o verificado"],
    ],
    flows: [
      ["Start", "Venta"],
      ["Venta", "Pago"],
      ["Pago", "Verifica"],
      ["Verifica", "Ok", "Sí"],
      ["Verifica", "End", "No"],
      ["Ok", "End"],
    ],
  },
  {
    file: "contenido-redes.bpmn",
    id: "ContenidoRedes",
    name: "Generación y revisión de contenido",
    note: "Proceso implementado técnicamente hasta la revisión humana. La publicación en la red es externa y manual.",
    nodes: [
      ["start", "Start", "Pedido de contenido"],
      ["task", "Genera", "Generar borrador"],
      ["gateway", "Revisa", "¿Aprobado por una persona?"],
      ["task", "Rechaza", "Rechazar el borrador"],
      ["task", "Aprueba", "Aprobar el borrador"],
      ["task", "Manual", "Publicar manualmente fuera del sistema"],
      ["end", "End", "Fin de la pieza"],
    ],
    flows: [
      ["Start", "Genera"],
      ["Genera", "Revisa"],
      ["Revisa", "Aprueba", "Sí"],
      ["Revisa", "Rechaza", "No"],
      ["Rechaza", "End"],
      ["Aprueba", "Manual"],
      ["Manual", "End"],
    ],
  },
];

function xml(process) {
  const nodeXml = process.nodes
    .map(([kind, id, name]) => {
      if (kind === "start") return `<startEvent id="${id}" name="${name}"/>`;
      if (kind === "end") return `<endEvent id="${id}" name="${name}"/>`;
      if (kind === "gateway") return `<exclusiveGateway id="${id}" name="${name}"/>`;
      return `<userTask id="${id}" name="${name}"/>`;
    })
    .join("");
  const flowXml = process.flows
    .map(([source, target, name], index) => {
      const label = name ? ` name="${name}"` : "";
      return `<sequenceFlow id="Flow_${index + 1}" sourceRef="${source}" targetRef="${target}"${label}/>`;
    })
    .join("");
  const shapes = process.nodes
    .map(([kind, id], index) => {
      const width = kind === "start" || kind === "end" ? 36 : kind === "gateway" ? 50 : 140;
      const height = kind === "start" || kind === "end" ? 36 : kind === "gateway" ? 50 : 80;
      return `<bpmndi:BPMNShape id="${id}_di" bpmnElement="${id}"><dc:Bounds x="${160 + index * 180}" y="120" width="${width}" height="${height}"/></bpmndi:BPMNShape>`;
    })
    .join("");
  const edges = process.flows
    .map(
      (_, index) => `<bpmndi:BPMNEdge id="Flow_${index + 1}_di" bpmnElement="Flow_${index + 1}"/>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" id="Definitions_${process.id}" targetNamespace="https://nutriland-ai.vercel.app/bpmn">
  <process id="${process.id}" name="${process.name}" isExecutable="false">
    <documentation>${process.note}</documentation>
    ${nodeXml}
    ${flowXml}
  </process>
  <bpmndi:BPMNDiagram id="Diagram_${process.id}">
    <bpmndi:BPMNPlane id="Plane_${process.id}" bpmnElement="${process.id}">
      ${shapes}
      ${edges}
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</definitions>
`;
}

for (const process of processes) writeFileSync(join(dir, process.file), xml(process));
console.log(processes.length);
