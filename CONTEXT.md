# Tour 3D planta INASEC

Plantilla `PLANTILLA_TOUR_3D.md` completada para este proyecto.

## 1. Resumen
- **Nombre:** inasec-tour-3d
- **Qué es:** recorrido 3D de la planta de Industria Nacional de Secado (INASEC), Paine, Chile.
- **Público:** posibles clientes y el equipo del proyecto (product owner, jefe de turno, analista de datos).
- **Objetivo:** mostrar los servicios y el flujo de proceso, y presentar el concepto de pantalla del jefe de turno.
- **Idioma:** español.
- **Restricciones:** sin personas ni fotos; los datos de la pantalla son ficticios y están rotulados como "Datos de ejemplo".

## 2. Escena
- **Escenario:** nave industrial en corte (piso y dos muros), con exterior para camión y planta de RILes.
- **Estilo:** realista suave, acero inoxidable, plataformas de vidrio verde azulado como el render de referencia.
- **Modelado:** solo geometrías primitivas de three.js (`src/models.js`).
- **Ambientación:** pilares, portón, tableros eléctricos, extintores, pasillos peatonales, transpaleta, grúa horquilla, camión.

## 3. Hotspots (`src/content.js`)
| # | Objeto | Color | Kicker | Título |
|---|---|---|---|---|
| 1 | Portón y pallets | #B7791F | Materias primas | Recepción de materias primas y envases |
| 2 | Racks | #B7791F | Materias primas | Bodega de materias primas |
| 3 | Mezcladora de cintas | #2F6663 | Servicio | Fraccionamiento y mezcla |
| 4 | Reactor | #C2412D (alerta) | Servicio químico | Hidrólisis |
| 5 | Secador spray | #2F6A9E | Servicio principal | Secado spray |
| 6 | Tamiz vibratorio | #2F6663 | Servicio | Tamizado |
| 7 | Línea de envasado | #2F6663 | Servicio | Envasado, pesaje y etiquetado |
| 8 | Pallets y camión | #4E7A2E | Producto terminado | Producto terminado y despacho |
| 9 | Oficina | #6A55A8 | Gestión | Oficina del jefe de turno (abre la pantalla) |
| 10 | Piscinas exteriores | #2E8A6E | Medio ambiente | Planta de tratamiento de RILes |

Líneas animadas: amarilla para el recorrido del producto por el piso; violeta para los controles PCC
(fraccionamiento, alimentación, cierre de envases) que llegan a la oficina.

## 4. Pantalla
- **Objeto:** monitor del escritorio del jefe de turno.
- **Contenido:** app de Control de PCC (`public/pcc.html`), cargada en un iframe al abrir la pantalla.
- **Secciones:** Panel, Registrar control, Desviaciones, Historial.
- **Datos:** simulados; los registros se guardan en el navegador de quien la usa.
- **Encaje:** en escritorio la app se dibuja a 1280 px de ancho y se escala al monitor 3D; en celular ocupa la pantalla completa bajo el botón "Volver a la planta".
- **Tema:** sigue el tema claro u oscuro del tour.
- **Salida:** botón "Volver a la planta" y tecla Esc (también desde dentro de la app).

## 5. Marca
- Primario #2F6663, secundario #8A9A9C, acento #E0A526, alerta #C2412D, datos #6A55A8.
- Títulos Archivo (condensada), texto Public Sans.
- Tema claro por defecto y oscuro con botón; se recuerda la elección.

## Fuentes de contenido
- Servicios y certificación: página de inicio de inasec.cl (la página /servicios bloquea la lectura automática).
- Etapas del proceso, PCC y oficina: diagrama de contexto del equipo.
- Planta de RILes: resolución del Servicio de Evaluación Ambiental (2022).
- Textos pendientes de validar con INASEC: descripción de hidrólisis y tamizado, capacidades reales.

## Ideas abiertas del diagrama
Optimización de materia prima, automatizar mediciones, fórmulas y recetas, flowsheet del proceso,
análisis exploratorio y definir el proceso de despacho.
