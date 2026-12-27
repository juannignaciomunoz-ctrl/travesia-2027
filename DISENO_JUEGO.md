# DISENO_JUEGO.md · «Travesía 2027»

Versión 0.4 · 20-12-2026 · Diseño en programación. Correcciones de la revisión con Gemini (§19), decisiones de Juan (§18) y rediseño visual tras la primera prueba (§20).
Fuente de metas, reglas y planes: `METAS.md`. Si este documento contradice a `METAS.md`, manda `METAS.md`.
Los puntos marcados **PUNTO A REVISAR POR JUAN** son decisiones que no se pueden resolver sin ti.

---

## 1. Resumen en una frase

Una PWA vertical donde el año 2027 es una **travesía de subida por un mapa con niebla** (estructura, concepto A). Cada semana del plan de lectura es una **aldea** donde vive un **atlas de ideas** con hilos y repaso espaciado (núcleo, concepto C). Las ideas que conectas abren lugares nuevos en el mapa. Todo progreso es acumulativo y nada descubierto se pierde.

## 2. Vocabulario (cada palabra tiene un solo significado)

| Término | Significado |
|---|---|
| **Senda** | El camino vertical del mapa, que sube de abajo hacia arriba. |
| **Tramo** | Unidad **espacial**: 150 metros de senda y una cuadrícula de 36 hexágonos. Termina en un campamento. |
| **Campamento** | Fin de un tramo. |
| **Metros** | Avance que sale del cierre semanal. Mueven tu posición en la senda. |
| **Altitud** | 600 m + metros ganados. |
| **Destellos** | Puntos que se ganan con acciones diarias y se acumulan en la **linterna**. |
| **Luz** | Cada 3 destellos se forma 1 luz, que despeja 1 hexágono. |
| **Fragmento** | Lo que aparece en un hexágono despejado. |
| **Aldea** | Una semana de un plan de lectura. |
| **Nodo / hilo / constelación** | Pieza del atlas, conexión entre dos piezas y conjunto de hilos de un bloque. |
| **Semana nueva** | Tarjeta de los lunes (inicio temporal). |
| **Cierre quincenal** | Tarjeta de los días 1 y 15. |
| **Reentrada** | Pantalla "Volver al sendero" que aparece después de una ausencia. |

## 3. Principios de diseño (verificables en cada pantalla)

| # | Principio | Base | Prueba concreta en el producto |
|---|---|---|---|
| P1 | Nada descubierto se pierde ni se deteriora | Regla 1 de METAS; evitar la aversión a la pérdida (Kahneman y Tversky, 1979) | Los hexágonos, campamentos, aldeas y nodos son permanentes (regla de marca de agua, §15). No hay rachas: solo contadores acumulados. |
| P2 | Fallar un día no rompe nada | Lally et al., 2010: omitir una oportunidad no afectó la formación del hábito | No existen cadenas de días. No hay contadores de días sin abrir la app. |
| P3 | El descanso elegido es progreso | Regla 2 | La pausa elegida suma metros y destellos, menos que "Avancé". |
| P4 | Menú, no horario | Regla 3 | No hay horas obligatorias. Menú semanal de 3 a 5 ítems. Nunca se muestran "pendientes atrasados". |
| P5 | Registro ≤ 40 s al día (≤ 2 min con repaso) y ≤ 5 min a la semana | Regla 4 | Cada pantalla declara su número de toques (§13). |
| P6 | Descubrir más que cumplir | Regla 5; brecha de información (Loewenstein, 1994) | La niebla muestra **pistas parciales** (ícono de lo que hay debajo). |
| P7 | Datos honestos | Regla 6 | Hay topes diarios (§7.4). **Nada viene preseleccionado**: las sugerencias se muestran destacadas y requieren tu toque. Toda edición recalcula las cifras. |
| P8 | Sin mirada externa | Regla 7 | Sin cuentas, servidor, compartir ni ranking. |
| P9 | Volver es fácil | Efecto "qué más da" (Polivy y Herman, 1985); efecto de inicio fresco (Dai, Milkman y Riis, 2014) | Pantalla de reentrada sin cifras de ausencia. Tarjetas de inicio en lunes, día 1, cambio de trimestre y cambio de plan, más el día 15 como hito personal tuyo. |
| P10 | Recompensas informativas, nunca tragamonedas | Deci, Koestner y Ryan, 1999; Ferster y Skinner, 1957 | Ver la nota que sigue a esta tabla. |
| P11 | Salud primero | Regla 8 y §7 de METAS | §10 (mano), §9.6 (montaña) y §9.7 (sueño). |

**Nota a P10.** El metaanálisis de Deci, Koestner y Ryan (1999) encontró que las recompensas **tangibles, esperadas y condicionadas** a la tarea reducen la motivación intrínseca, mientras que la retroalimentación verbal e informativa la aumenta. Por eso los metros y destellos se presentan como **información sobre lo que hiciste**: no se canjean por nada externo ni se "pagan". No hay horarios de recompensa de razón variable (Ferster y Skinner, 1957), como botines aleatorios o cajas sorpresa, porque generan respuesta compulsiva. Lo que revela cada luz es determinista (§8).

## 4. Las dos monedas

| Moneda | Se gana con | Para qué sirve |
|---|---|---|
| **Metros** | Cierre semanal: cada dimensión vale Avancé 10, Algo 6 o Pausa elegida 3. Además, logro +10 y preguntas de energía +5. Máximo 105 por semana. Es la misma escala de Expedición 2027. | Posición en la senda y altitud. |
| **Destellos** | Acciones diarias (§7.4). Cada 3 forman 1 luz. | Despejar niebla y revelar fragmentos. |

- **Proyección semanal:** durante la semana, la senda dibuja una **línea punteada** desde tu posición hasta donde llegarías con lo registrado (calculado con la regla del §7.5). Al cerrar la semana, la línea punteada se vuelve camino firme. Así el marcador no se queda quieto 6 días.
- **Ritmo esperado** (simulación de una semana media en §7.4): unos 45 destellos, o sea unas 15 luces por semana, y de 50 a 70 metros. Un tramo de 36 hexágonos y 150 m dura **unas 2 a 3 semanas en ambos ejes**, así que la niebla y el avance van acompasados.

## 5. Mapa y progresión (estructura A)

### 5.1 La senda vertical
- Es una franja vertical de hexágonos de 6 de ancho que **sube como una montaña**. Se recorre con el *scroll* vertical nativo y un botón **"Centrar en mí"**. No hay flechas ni pellizco para hacer zoom.
- **Tramo** = 150 m = 6 filas × 6 hexágonos = 36. Su número es `floor(metrosGanados / 150) + 1`.
- **Biomas,** que cambian por metros ganados:

  | Bioma | Metros ganados |
  |---|---|
  | Precordillera | 0-749 |
  | Valle | 750-1.499 |
  | Alta montaña | 1.500-2.249 |
  | Estepa patagónica | ≥ 2.250 |

  Cada bioma trae una paleta y un conjunto de fragmentos de montaña propios.
- **Cumbres simbólicas por altitud** (heredadas de Expedición): San Cristóbal 880 m (280 m ganados), El Carbón 1.370 (770), La Cruz 2.552 (1.952) y el Aconcagua 6.961 como horizonte de varios años. Son hitos del mapa, distintos de las cumbres reales (§9.6).

### 5.2 Luces y elección del hexágono
- Cada vez que se completan 3 destellos se forma 1 luz.
- **Modo automático** (predeterminado, 0 toques): la luz despeja el hexágono con niebla más cercano a tu posición cuya pista coincide con la dimensión que más destellos aportó desde la última luz.
- **Modo elegir** (opcional, 1 toque): se iluminan 3 hexágonos candidatos con su **pista visible** (ícono de dimensión: bota, libro, persona, mochila…) y eliges uno. Los candidatos salen de las 3 dimensiones con más destellos desde la última luz. Esto da agencia y aplica de verdad la brecha de información.
- **Orden de los hexágonos disponibles:** tramo actual → tramo siguiente (vista desde el **mirador**, que deja esos hexágonos ya despejados cuando llegas) → tramos anteriores con niebla. La luz siempre tiene dónde ir.

### 5.3 Campamentos
Al llegar a uno:
1. Tarjeta del tramo: hechos registrados en las semanas que duró, sin juicios ni porcentajes.
2. Eliges 1 de 3 objetos de recuerdo. Los objetos son estéticos y aparecen en la vista del campamento.
3. Se abre el tramo siguiente.

### 5.4 Rutas y lugares en el mismo mapa
- **Aldeas:** aparecen al costado de la senda **en el punto donde estabas cuando la visitaste**. El mapa es tu historia real, no un calendario.
- **Miradores (puente C → A):** al iluminar una constelación (§6.5) aparece un mirador en tu posición, con su nombre (por ejemplo "Mirador de Grecia") y 3 hexágonos del tramo siguiente ya despejados. La constelación final de cada plan abre un **paso** especial que marca la transición del plan 1 al plan 2.
- **Ruta del O:** sendero lateral con sus 5 etapas (§9.4).
- **Refugios:** un peldaño social hecho levanta un refugio junto a la senda (§9.3).
- **Cruce de caminos:** de terreno, investigación o plan B. Aparece en el tramo en que estés en marzo y muestra los datos del expediente (§9.5).

## 6. Aldeas y Atlas de Curiosidad (núcleo C)

### 6.1 Aldea = una semana del plan
- **Contenido:** `planes.json` estático (46 semanas). Cada entrada trae tema, texto, obra o acción, bloque y pregunta del bloque.
- **Aldea sugerida:** `semanaPlan = floor((hoy − inicioPlan) / 7) + 1`, donde `inicioPlan` es el **domingo 18-10-2026** para el plan 1 y `inicioPlan2` es la fecha que fijes. Este cálculo no depende de las semanas ISO del cierre semanal. El 20-12-2026 corresponde a la semana 10.
- Hoy muestra la **aldea en curso** ("Aldea en curso: S10 · Gattaca"), que fija Juan (en la primera apertura o en Ajustes). El calendario solo propone el valor inicial. Nunca dice "vas atrasado". Se puede ocultar con el ajuste **"Temporada sin lectura"** (por ejemplo, enero y febrero de 2027).
- **Modos de visita.** Todos suman 2 destellos, pero quedan registrados por separado para que los datos sean honestos:
  - **Lectura completa** → estado `leida`.
  - **Con resumen** (el plan es un menú) → `resumen`.
  - **Solo la obra** → `obraVista`.
  - **Dejar para después:** la aldea queda `porVisitar`, sin marca de color.

### 6.2 Página del cuaderno (una por aldea, ≤ 3 min)
Tres campos de texto amplios (`<textarea>`): **idea central**, **dónde la veo** (en la obra o en Chile) y **en qué no estoy de acuerdo**.

**Dictado:** se usa el micrófono del **teclado del teléfono**. Una PWA no puede abrir el dictado del sistema desde un botón propio, y la API de voz del navegador envía audio a servidores externos. Ajustes incluye una guía para activar el dictado sin conexión del teclado. No hay botón de micrófono propio.

Después del cuaderno vienen **2 o 3 preguntas de repaso de ideas**, sugeridas desde plantillas y editables.

### 6.3 Nodos
Todos tienen campos comunes `{ id, tipo, titulo, aldea|null, creado, auto }`. Los tipos son:
- **autor**, **obra** y **preguntaBloque**: automáticos al visitar la aldea. Una aldea con dos autores (por ejemplo, S10: Rousseau y Kant) genera dos nodos.
- **crítico** (lectura en espejo): se crea con un enlace a uno o más autores.
- **caso**: tu caso chileno del plan 2.
- **curso**: los cursos de marco lógico (marzo a mayo) y *Social Psychology* de Plous (junio a agosto). Cada curso es una "aldea de curso" sin semana fija.
- **cambioDeOpinion**: "antes pensaba / ahora pienso / por qué". Recibe un **sello** visible en el Atlas y 2 destellos, con tope de 1 por semana.

### 6.4 Hilos
- Conectan **dos nodos cualesquiera**, aunque sean de distintos bloques o de distintos planes. La frase es tuya y tiene máximo 140 caracteres.
- Los bloques a los que pertenece un hilo **se infieren de sus nodos**, así que un hilo entre planes cuenta para ambas constelaciones.
- Siempre son opcionales. Un hilo se convierte en pregunta de repaso con 1 toque.

### 6.5 Constelaciones y torpedo
- Hay una constelación por bloque, y su centro es la pregunta del bloque. Además hay una **constelación de ensayo** por plan, que acepta nodos de cualquier bloque (y de ambos planes para el ensayo del plan 2).
- Se **ilumina** cuando tiene al menos 3 hilos y una respuesta tuya de hasta 5 líneas a la pregunta. Al iluminarse se crea un mirador en el mapa (§5.4).
- **Exportar torpedo** (texto de una página): incluye la pregunta, tu respuesta, los hilos, las páginas del cuaderno, los críticos y los cambios de opinión. Es el material de partida para el ensayo del plan 1 (S24) y el del plan 2 (S22).

### 6.6 Repaso espaciado de ideas
**Intervalos por escalón:** 0 → 1 día · 1 → 3 días · 2 → 7 días · 3 → 30 días · 4 = **asentada** (con un repaso opcional a los 90 días).

| Resultado (lo marcas tú) | Efecto | Texto que ve Juan |
|---|---|---|
| **Salió completa** | Sube 1 escalón. | "Se aleja: ya la tienes." |
| **Costó** | Mismo escalón. Próxima fecha = mitad del **último intervalo usado**, con mínimo 1 día. | "Vuelve antes para fijarla." |
| **Se me escapó** | Vuelve al escalón 0 (1 día). | "Vuelve mañana: recuperar ya es practicar." |

Todos los resultados dan +1 destello (intentar recordar es la práctica; Roediger y Karpicke, 2006; Cepeda et al., 2006). Se guarda `ultimoIntervaloDias`, de modo que dos "Costó" seguidos acortan correctamente: 7 días → 3 → 1.

**Cola diaria:**
- Las preguntas pendientes se ordenan por `proxima` ascendente y, si empatan, por escalón ascendente. Hoy muestra **2**, y existe un botón "una más" con un máximo de 5 en total.
- **Redistribución silenciosa:** si hay más de 6 pendientes, las que pasan de la posición 6 se reprograman de a 2 por día en los días siguientes, manteniendo el orden. Su escalón no cambia.
- Nunca se muestra el tamaño de la cola.

**Flujo:** pregunta → la respondes en voz alta sin mirar → "Ver mi cuaderno" → marcas el resultado. La app no graba audio.

## 7. Flujo diario y semanal

### 7.1 Flujo diario (20-40 s; con repaso, menos de 2 min)
```
Hoy
 1. Tarjeta "Cómo amanezco" — un paso a la vez, se pliega al responder:
    Energía (1 toque) → Mano (1 toque, opcional) → Sueño (1 toque, opcional)
    Plegada queda: «Energía 3 · Mano verde · 7-8 h»  (tocar para editar)
 2. Sugerencia según energía (solo texto)
 3. Hecho hoy: chips de 1 toque                  (2-4 toques)
 4. Mañana (opcional): [Cerro mañana] [Algo importante mañana]
 5. Luz: animación ≤ 1,5 s si se formó una (se puede omitir)
 6. Repaso (opcional): 2 preguntas por voz        (≈ 60-80 s)
```
- Sin repaso son entre **5 y 8 toques** en total. Ningún paso es obligatorio.
- **"Algo importante mañana"** activa el protocolo de descanso **la noche anterior**: "Con poco sueño sube la ansiedad. ¿Cierras temprano hoy?". También agrega una pausa elegida sugerida para hoy.

### 7.2 Sugerencia según energía
| Energía | Texto |
|---|---|
| 1-2 | "Día liviano. Una cosa pequeña del menú, o una pausa elegida. Ambas cuentan." |
| 3 | "Una o dos cosas del menú." |
| 4-5 | "Lo que te dé curiosidad del menú." |

Si el semáforo de la mano está en amarillo o rojo y hoy hay fuerza o cerro, se agrega: "Revisa agarre y bastones según tu semáforo." Es solo un recordatorio, sin prescribir ejercicios.

### 7.3 Chips: de un toque y con subflujo
Los chips de **1 toque** están arriba y los que **abren un mini-flujo** abajo, marcados con "›".

| Chip | Toques |
|---|---|
| Fuerza, Caminata larga, Aldea, Repaso, Postulación, Artículo, Curso, Pausa elegida | 1 |
| Ahorro O › (montos rápidos +$10.000 / +$30.000 / Otro) | 2 |
| Peldaño › (escalera y peldaño preseleccionados, ansiedad en 5 bandas, guardar) | 3-4 |
| Preparar salida › (checklist) | 6 |
| Registrar salida › (lugar preseleccionado, desnivel opcional, guardar) | 2-3 |
| Paso del O › (equipo o reserva de una lista) | 2 |

### 7.4 Destellos, topes y simulación
| Acción | Destellos | Tope |
|---|---|---|
| Energía registrada | 1 | 1/día |
| Sueño registrado | 1 | 1/día |
| Fuerza (BodBot) | 2 | ver tope físico |
| Caminata larga con mochila | 3 | ver tope físico |
| Registrar salida a cerro | 2 | ver tope físico |
| **Tope físico combinado** (fuerza + caminata + salida) | — | **5/día** |
| Preparar salida (checklist completa) | 2 | 1/día |
| Visita de aldea o de curso | 2 | 1/día |
| Página del cuaderno | 3 | 1 por aldea |
| Pregunta repasada | 1 | 5/día |
| Hilo creado | 1 | 3/día |
| Cambio de opinión | 2 | 1/semana |
| Peldaño social | 3 | 2/día |
| Postulación / conversación informativa / voluntariado | 2 | 3/día |
| Paso del O (ahorro, equipo, reserva) | 1 | 3/día |
| Artículo | 2 | 2/día |
| Pausa elegida | 1 | 1/día |

Los topes no se muestran. Cuando se alcanza uno, el chip queda marcado y no ofrece más.

**Simulación de una semana media:** energía 6 + sueño 5 + fuerza 6 + aldea 4 + cuaderno 3 + repaso 10 + peldaño 3 + postulaciones 4 + O 2 + pausa 2 = **45 destellos = 15 luces**. Un tramo de 36 hexágonos se despeja en unas 2,4 semanas, lo que coincide con los 150 m a 50-70 m por semana. Hay que recalibrar después de 4 semanas de uso real.

### 7.5 Cierre semanal (≤ 5 min; existe un cierre exprés de 30 s)
1. **Las 9 dimensiones.** Bajo cada una se ven sus chips de la semana. La opción sugerida aparece **con contorno, pero no seleccionada**, y cada dimensión requiere tu toque (9 toques).

   | Dimensión | Sugiere Avancé si… | Sugiere Algo si… |
   |---|---|---|
   | Deporte | ≥ 3 sesiones físicas | 1-2 |
   | Montaña | salida registrada | preparación, curso o caminata larga |
   | Estudio | página del cuaderno | visita de aldea o curso, o ≥ 3 repasos |
   | Circuito O | ≥ 2 pasos del O | 1 |
   | Carrera | conversación o voluntariado | etiqueta de energía o una acción de carrera |
   | Trabajo | ≥ 2 postulaciones o un hito | 1 |
   | Artículo | un hito | una acción |
   | Sueño | — | ≥ 5 registros de sueño |
   | Social | ≥ 1 peldaño | — |

   "Pausa elegida" siempre está disponible y nunca se sugiere: es una decisión tuya.
2. **Opcionales:** logro de la semana, "me dio energía" y "me la quitó" (con una etiqueta opcional: terreno / investigación / gestión de personas / otra, para el expediente).
3. **Menú de la semana** (3-5 ítems, sugeridos según el Foco del trimestre, la aldea, BodBot y el próximo peldaño).
4. **Si-entonces** de la semana (1-2).
5. Tarjeta de **semana nueva**.

- **Cierre exprés:** solo el paso 1, en unos 30 s.
- **Semanas pasadas:** se pueden cerrar o editar en cualquier momento, como en Expedición 2027. Una semana sin cerrar no muestra ninguna alerta: simplemente queda "abierta".

### 7.6 Tarjetas temporales
- **Lunes:** semana nueva.
- **Día 1 y día 15:** cierre quincenal con el botón directo **"Exportar Cierre"** (§12.1).
- **Cambio de trimestre:** Foco del trimestre nuevo.
- **Cambio de plan:** paso especial en el mapa.

## 8. Fragmentos
Lo que revela una luz depende de la **pista del hexágono** (su dimensión), no del azar.

| Pista | Fragmento | Fuente |
|---|---|---|
| Deporte, Montaña | Hoja del atlas de montaña (trozo de mapa, ficha de técnica o equipo) | Banco curado. **Cada dato se verifica con su fuente antes de cargarse.** |
| Estudio | Nodo sugerido, pregunta del bloque, una página tuya antigua | `planes.json` y tu cuaderno |
| Social | Uno de tus registros de peldaño ("cómo me hablé después") o un si-entonces social | Tus registros y plantillas de si-entonces (no se importa nada de Modo Protagonista) |
| Carrera, Trabajo, Artículo | Tarjeta del expediente con tus datos | Tus registros |
| Sueño, Pausa | Contemplación: un logro tuyo, cielo nocturno | Banco de logros |

El contenido propio de Juan tiene prioridad sobre el genérico.

## 9. Mecánicas por dimensión

### 9.1 Intenciones de implementación
- Formato: **Si** [situación] **entonces** [acción pequeña] (Gollwitzer y Sheeran, 2006).
- Plantillas iniciales:
  - "Si es martes o jueves y llego sin energía, entonces hago 20 min de movilidad."
  - "Si un texto pesa más de 2 días, entonces leo el resumen y voy a la obra."
  - "Si llego al club y me da ansiedad, entonces saludo a una persona por su nombre y ahí puedo irme."
  - "Si me quedo en blanco, entonces miro el título y digo «lo central aquí es…»."
  - "Si me hablo con dureza, entonces abro Reparar."
- Hay un máximo de 2 activos, que se ven en Hoy. **Notificación diaria opcional** (decidido): desactivada por defecto, se activa en Ajustes, una sola al día a la hora que elijas (nunca entre las 21:00 y las 08:00), con texto neutro que muestra un si-entonces activo.
- En el cierre semanal se pregunta "¿te sirvió?" (sí / a medias / no lo usé). Es información, no puntúa.

### 9.2 WOOP
Tarjeta opcional con deseo, resultado, obstáculo interno y plan (Oettingen, 2014). Se usa para los hitos con fecha: el correo al profesor, el voluntariado, la decisión de junio y la reserva del O para la temporada 2027-28. El plan se convierte en un si-entonces con 1 toque.

### 9.3 Escalera social (refugios)
- Tres escaleras: Club, Trabajo y Viaje, con los peldaños de METAS §3.
- **Registro:** ansiedad en **5 bandas** de botones grandes (0-1 · 2-3 · 4-5 · 6-7 · 8-10): **antes** y **máxima durante** la acción. Opcional por voz: "¿cómo me hablé después?".
- **Desbloqueo** (decidido por Juan el 20-12-2026): se **ofrece** el peldaño siguiente cuando **los 2 últimos registros** del peldaño actual tienen ansiedad **máxima durante** en la banda 2-3 o menor. Subir siempre es una oferta. Motivo: la ansiedad "después" está sesgada por el alivio de terminar. Nota: el enfoque de aprendizaje inhibitorio (Craske et al., 2014) sostiene que no es necesario que el miedo baje durante la exposición para aprender, así que el umbral es un criterio práctico de ritmo, no clínico.
- Nunca se pregunta cómo reaccionaron los demás.

### 9.4 Circuito O (ruta paralela)
1. **Ruta elegida: B** (decidido por Juan el 20-12-2026): circuito O a fines de febrero de 2028. Reservar apenas abra la temporada 2027-28. En marzo de 2027 se hace una ruta corta en el sur. La ficha muestra fechas, ahorro meta frente al actual, caminatas largas hechas y estado de las reservas. Aviso fijo: **"Reserva apenas abra la temporada 2027-28. Revisa las reglas vigentes de CONAF antes de reservar."** La ruta se puede cambiar en Ajustes; el cambio queda guardado con fecha y motivo.
2. **Ahorro:** meta editable y movimientos registrados con montos rápidos.
3. **Equipo:** checklist editable.
4. **Reservas:** lista **editable**, que se llena con lo que exija CONAF al reservar. Viene precargada con los puntos del itinerario de referencia de METAS (Central, Serón, Dickson, Los Perros, Paso John Gardner, Grey, Paine Grande, Francés/Cuernos), todos marcados "verificar". Recordatorios: registro en la Guardería Coirón y cupo diario.
   **PUNTO A REVISAR POR JUAN (abierto):** Gemini afirma que en el Paso John Gardner no hay campamento. Ha existido un campamento llamado "Paso" en ese sector, así que no lo puedo confirmar ni descartar sin la fuente oficial vigente. Por eso la lista es editable.
5. **Caminatas largas con mochila:** fecha, horas, peso y desnivel. Muestra la progresión del sábado hacia 90-120 min con más peso. Incluye la **ruta corta del sur de marzo de 2027** como etapa (corresponde a la ruta B).

Los datos del circuito se muestran como "dato 2025-26, verificar". No se programan como verdad.

### 9.5 Carrera, trabajo, artículo y preguntas del año (expediente)
- **Contadores acumulados:** conversaciones informativas (meta 3), voluntariado y postulaciones por mes.
- **Hitos de trabajo** con fecha sugerida y sin alertas: part time y encuestador (enero), plan de invierno para personas en situación de calle (abril-mayo), Servicio País (octubre, si tienes el título).
- **Cruce de caminos:** datos crudos de las etiquetas de energía, sin veredicto. Ejemplo: "En 8 semanas, terreno apareció 5 veces como «me dio energía»".
- **Artículo:** correo al profesor, versión corregida, envío.
- **Preguntas abiertas del año:** tarjeta con las preguntas de METAS §10 (terreno o investigación, licencia clase B; la del O ya viene respondida: ruta B), cada una con notas y una fecha de decisión opcional.

### 9.6 Montaña y deporte
- **Fuerza:** chip disponible todos los días; BodBot sugiere martes, jueves y sábado.
- La salida a cerro tiene **dos momentos, ambos positivos**:
  1. **Preparar salida** (antes, +2 destellos con la checklist completa): ruta y acceso legales y oficiales, registro si corresponde, hoja de ruta enviada a alguien, semáforo de la mano revisado, de día y desnivel acorde a tu preparación.
  2. **Registrar salida** (al volver, **+2 siempre**): lugar, desnivel y notas. Se registra lo que pasó de verdad, sin recompensa retenida.
- **Cumbres reales:** San Cristóbal (noviembre de 2026) y El Carbón (21-11-2026) vienen precargadas. La Cruz y la Sierra de Ramón integral tienen su propia ficha. **La integral invernal en solitario queda bloqueada** hasta que registres el curso de montaña invernal como hecho.
- **"Cerro mañana"** marca el viernes como pausa elegida sugerida.

### 9.7 Sueño
Un toque opcional: "anoche dormí" (< 6 / 6-7 / 7-8 / > 8 h). Junto con "Algo importante mañana" alimenta la sugerencia de descanso. Nunca da alertas.

### 9.8 Reparar
- Botón **"Reparar"** de 48 dp o más en Hoy.
- Tres campos: qué pasó, qué reparo y qué hago distinto. **Ahí termina.**
- Al guardar: "Listo. Esto ya está reparado." Opcionalmente, "qué hago distinto" se convierte en un si-entonces.

### 9.9 Volver al sendero (reentrada)
Si pasaron 4 o más días sin abrir la app, la pantalla de reentrada muestra:
- tu posición en el mapa ("nada se movió y nada se perdió");
- anotar algo de estos días (opcional, chips por día);
- reparar (opcional);
- **Seguir caminando.**

Nunca se muestra cuántos días pasaron.

## 10. Cuidado de la mano (lesión del pulgar)

1. **Sin gestos exigentes:** no hay arrastrar, pellizcar, deslizar horizontal, mantener presionado ni tocar rápido. Solo se permite el *scroll* vertical nativo. Las pantallas principales (Hoy, Repaso, Semana por partes) caben sin *scroll* en 360 × 740 dp.
2. **Objetivos grandes:** 56 dp en acciones principales y 48 dp en secundarias, con 8 dp de separación. Con 5 botones de 56 dp + 4 × 8 dp + 2 × 16 dp de margen = 344 dp, cabe en 360.
3. **Acciones en el tercio inferior** y la información pasiva arriba. Ajuste **mano para usar**: derecha / izquierda / índice (espeja la disposición). Recomendado: el índice de la otra mano.
4. **Toques contados:** cada pantalla declara su presupuesto (§13).
5. **Texto:** campos amplios con dictado del teclado (§6.2). Escribir nunca es obligatorio.
6. **Sin tiempo ni reflejos:** sin temporizadores, minijuegos de habilidad ni combos.
7. **Sesiones cortas:** en Hoy y Mapa aparece un aviso amable a los 3 minutos, una vez por sesión ("Ya está todo lo de hoy. El mapa te espera mañana"). **No aparece** en Aldea, Atlas ni Semana, que legítimamente duran más.
8. **Modo mano suave** (semáforo amarillo o rojo): botones más grandes, sin hilos ni escritura sugerida, repaso solo por voz con 1 toque, y una vista **"Contemplar"**: recorrer logros y fragmentos con un solo botón "siguiente", sin pulgar fino.
9. **Notificaciones:** ninguna entre las 21:00 y las 08:00. Ninguna para "volver a jugar".

## 11. Pantallas
Navegación inferior: **Hoy · Mapa · Atlas · Más.**

### 11.1 Hoy (5-8 toques sin repaso)
```
┌──────────────────────────────┐
│ Tramo 9 · 1.840 m · dom 20   │  ← información pasiva
│ Aldea sugerida: S10 Gattaca  │
│ Si-entonces: «Si un texto…»  │
├──────────────────────────────┤
│ Cómo amanezco                │
│ Energía: (1)(2)(3)(4)(5)     │  ← se pliega al responder y
│ [ luego Mano, luego Sueño ]  │     pasa a mano y luego sueño
├──────────────────────────────┤
│ «Una o dos cosas del menú»   │
│ Hecho hoy                    │
│ [Fuerza] [Aldea] [Pausa eleg]│  ← 1 toque
│ [Postulación] [Curso] [+]    │
│ [Peldaño ›] [Ahorro O ›]     │  ← subflujo
│ Mañana: [Cerro] [Importante] │
├──────────────────────────────┤
│ [ Repaso ▶ ]    [ Reparar ]  │  ← tercio inferior, ≥ 48 dp
├──────────────────────────────┤
│  Hoy   Mapa   Atlas   Más    │
└──────────────────────────────┘
```
Si el último respaldo tiene 14 días o más, aparece una franja discreta **"Respaldo ▸"** sobre la barra inferior.

### 11.2 Mapa (0-2 toques)
```
┌──────────────────────────────┐
│ 1.840 m · El Carbón ✓        │
│ Faltan 60 m al campamento    │
├──────────────────────────────┤
│  ░ ░ 📖 ░ ░ ░   ← niebla con pistas
│  ░ ✦ ✦ ░ 👣 ░
│  ✦ ✦ ● ✦ ░ ░   ● = tú
│  ✦ ✦ ✦ ✦ ✦ ░   ┊ proyección
│  🏠 aldea S9 · ⛺ campamento 8
│        (scroll vertical)     │
├──────────────────────────────┤
│ [Centrar en mí]  [Elegir luz]│
└──────────────────────────────┘
```

### 11.3 Aldea (visita 1 toque; cuaderno ≤ 3 min)
```
┌──────────────────────────────┐
│ S10 · Atreverse a pensar     │
│ Rousseau · Kant · Gattaca    │
│ Pregunta del bloque…         │
├──────────────────────────────┤
│ [Completa][Resumen][Solo obra]│
│ [Después]                    │
├──────────────────────────────┤
│ Cuaderno: Idea / Dónde la veo│
│ / En qué no estoy de acuerdo │
│ Preguntas (2-3) · Nodos ·    │
│ [Crear hilo]                 │
└──────────────────────────────┘
```

### 11.4 Repaso (2 toques por pregunta)
Pregunta a pantalla completa → "Respóndela en voz alta" → [Ver mi cuaderno] → [Salió completa] [Costó] [Se me escapó]. Al final: "2 ideas repasadas."

### 11.5 Atlas (navegación libre)
Lista por plan, bloque y cursos. Cada bloque muestra su constelación como lista de nodos e hilos, con un dibujo simple de solo lectura. Filtros: autores, obras, críticos, casos, cursos y cambios de opinión (con sello). Botones **Crear hilo** (2 selecciones + texto) y **Exportar torpedo**.

### 11.6 Semana (9 toques el exprés; completo ≤ 5 min)
```
┌──────────────────────────────┐
│ Semana 2026-W52 · abierta    │
│ Deporte  · fuerza ×3         │
│  [Avancé] (Algo) (Pausa)     │  ← contorno = sugerido; no marcado
│ Estudio  · aldea S10         │
│  (Avancé) (Algo) (Pausa)     │
│ … 9 dimensiones …            │
├──────────────────────────────┤
│ [Cierre exprés listo] [Más ▸]│  ← logro, energía, menú, si-entonces
└──────────────────────────────┘
```
La pestaña **Progreso** muestra el **Foco del trimestre** (las 4 prioridades de METAS §4), el **mapa de color de las últimas 12 semanas** por dimensión y las semanas abiertas para editar.

### 11.7 Más
Circuito O · Escaleras · Expediente · Montaña · Banco de logros · Reparaciones · Si-entonces y WOOP · Teoría (por qué funciona cada mecánica, con su referencia) · Ajustes (mano, notificaciones, aldea actual, temporada sin lectura, modo de luz, guía de dictado) · Respaldo.

### 11.8 Pantallas de flujo
| Pantalla | Contenido | Toques |
|---|---|---|
| Circuito O | 5 etapas como lista vertical; cada una abre su ficha | 1 por etapa + edición |
| Escalera | 3 escaleras en pestañas; peldaño actual destacado; [Registrar intento] | 3-4 |
| Reparar | 3 campos + [Listo] | 1 + texto |
| Volver al sendero | Mapa + 2 opcionales + [Seguir caminando] | 1 |
| Primera apertura | §14 | ≤ 2 min |

## 12. Exportación y respaldo

### 12.1 Cierre (texto, formato de METAS §9), para 2 o 4 semanas
```
- Carrera: Avancé, Algo. Notas...
- ...(9 dimensiones)
- Logros: ...
- Me dio energía: ...
- Me quitó energía: ...
- Semanas registradas en total y altitud: 34 semanas · 3.120 m
```
La "racha" se reemplaza por **semanas registradas en total**.

### 12.2 Respaldo
- **Exportar:** JSON completo con `meta: { exportadoEn, appVersion, version, migracionesAplicadas }`. Se descarga con un gesto del usuario.
- **Importar:** antes de sobrescribir, se guarda una **instantánea de reversión dentro de IndexedDB** (no se depende de una descarga automática, que los navegadores móviles bloquean), y se pide confirmación.
- **Persistencia:** al iniciar se pide `navigator.storage.persist()` para reducir el riesgo de que el navegador borre los datos. En iPhone conviene usar la app instalada en la pantalla de inicio. Se guarda `ultimoRespaldo`; si tiene 14 días o más, aparece la franja de Hoy.

## 13. Presupuesto de toques por flujo
| Flujo | Toques | Tiempo objetivo |
|---|---|---|
| Diario sin repaso | 5-8 | 20-40 s |
| Repaso | 2 por pregunta | 30-40 s por pregunta |
| Peldaño | 3-4 | 15 s |
| Preparar salida | 6 | 20 s |
| Cierre exprés | 9 | 30 s |
| Cierre completo | 9 + opcionales | ≤ 5 min |
| Reentrada | 1 | 5 s |

## 14. Primera apertura (≤ 2 min)
1. **Mano para usar** (1 toque).
2. **¿En qué aldea vas?** Viene prellenado con S10 según el calendario y se puede editar.
3. **"Marcar S1-S9 como recorridas antes de la app"** (1 toque): las aldeas quedan con estado `previa` y se dibujan en el **valle de inicio** del mapa, sin destellos.
4. **Preguntas semilla:** se proponen 3 preguntas de plantilla de las aldeas previas (por ejemplo, "¿Qué depende de mí según Epicteto?"). Las aceptas o editas. Así el repaso funciona desde el día 1.
5. **Precarga:** los 10 logros de METAS §8, las 2 cumbres reales y los si-entonces de plantilla.
6. **Expedición 2027:** el juego la reemplaza (decidido). Su historial está vacío, así que **no hay importador**: el juego parte desde cero, con los logros y cumbres precargados del paso 5.
7. **La Bitácora del pulgar también queda reemplazada** (decidido): el semáforo diario de la mano en Hoy pasa a ser el registro oficial de la mano.

## 15. Estructura de datos (JSON)

**Reglas:**
- **Implementación (etapa 1):** los registros de peldaño y los movimientos de ahorro del O viven **solo** dentro de `dias[fecha].acciones[].datos`. `escaleras` guarda solo el peldaño actual, y el ahorro total se calcula desde las acciones. Así hay una sola fuente y quitar una acción la borra de todas partes. Los destellos tampoco se guardan por acción: se recalculan con los topes. El contenido estático (`planes.json`) quedó como el módulo `js/datos.js`.
- **IndexedDB es la única fuente de verdad.** `localStorage` guarda solo una copia de arranque del tema y la mano, para pintar la primera pantalla.
- **Registros frente a derivados:** `metrosGanados`, `altitud`, `tramoActual`, la linterna y las sugerencias se **recalculan** desde los registros. Se guardan solo en `cache`, que es desechable.
- **Marca de agua (P1):** los **descubrimientos** (`hexRevelados`, `campamentos`, `miradores`, `cumbresMapa`) son registros permanentes. Si editas datos y los metros recalculados bajan, tu posición y la linterna se ajustan con honestidad, pero nada descubierto se oculta.
- **Fechas** siempre en `AAAA-MM-DD`, con `precision: "mes"` cuando corresponda. **IDs:** UUID v4 en todas las colecciones.
- **Semanas del cierre:** ISO 8601 (`AAAA-Www`, de lunes a domingo). **2026 tiene 53 semanas ISO** (2026-W53 = 28-12-2026 a 03-01-2027): debe haber una prueba unitaria para eso. Las semanas del plan se calculan aparte (§6.1).

```json
{
  "meta": { "version": 2, "appVersion": "0.1.0", "creado": "2026-12-20",
            "migracionesAplicadas": [], "exportadoEn": null, "ultimoRespaldo": null,
            "ultimaApertura": "2026-12-20" },
  "perfil": {
    "manoUso": "indice",
    "modoLuz": "automatico",
    "temporadaSinLectura": false,
    "notificaciones": { "activas": false, "hora": "09:00" },
    "inicioPlan": "2026-10-18", "inicioPlan2": null,
    "aldeaActual": "P1-S10"
  },
  "dias": {
    "2026-12-21": {
      "energia": 3, "mano": "verde", "suenoHoras": "7-8",
      "manana": { "cerro": false, "importante": true },
      "acciones": [
        { "id": "3f6c…", "tipo": "fuerza", "dim": "deporte", "nota": "", "destellos": 2 },
        { "id": "9a21…", "tipo": "pausa", "dim": null, "nota": "", "destellos": 1 }
      ]
    }
  },
  "semanas": {
    "2026-W52": {
      "cerrada": true, "modo": "completo",
      "dims": {
        "carrera": "avance", "trabajo": "algo", "articulo": "pausa",
        "estudio": "avance", "montana": "algo", "circuitoO": "algo",
        "deporte": "avance", "sueno": "algo", "social": "pausa"
      },
      "notas": { "carrera": "1.ª conversación agendada" },
      "logro": "Correo al profesor enviado",
      "energiaMas": { "texto": "Caminata al Carbón", "etiqueta": "terreno" },
      "energiaMenos": { "texto": "Trámites", "etiqueta": "otra" },
      "menu": ["fuerza", "P1-S10", "peldano:club:0", "ahorroO"],
      "siEntoncesActivos": ["c1d2…"]
    }
  },
  "mapa": {
    "hexRevelados": [
      { "hexId": "t9-r2-c3", "tramo": 9, "dim": "estudio", "fragmentoId": "frag-est-014", "fecha": "2026-12-21" }
    ],
    "campamentos": [{ "tramo": 8, "fecha": "2027-01-18", "recuerdo": "brujula" }],
    "miradores": [{ "constelacion": "P1-B1", "metros": 600, "fecha": "2026-12-27" }],
    "cumbresMapa": [{ "id": "san-cristobal", "fecha": "2026-12-20" }, { "id": "el-carbon", "fecha": "2026-12-20" }]
  },
  "aldeas": {
    "P1-S10": {
      "estado": "resumen", "fecha": "2026-12-22", "posicionMetros": 1180,
      "cuaderno": { "idea": "", "dondeLaVeo": "", "desacuerdo": "" },
      "criticos": []
    },
    "P1-S01": { "estado": "previa", "fecha": "2026-12-20", "posicionMetros": 0,
                "cuaderno": null, "criticos": [] }
  },
  "cursos": [
    { "id": "curso-marco-logico", "titulo": "Formulación de proyectos con marco lógico", "inicio": "2027-03", "fin": "2027-05", "estado": "porEmpezar" },
    { "id": "curso-plous", "titulo": "Social Psychology (Scott Plous, Coursera)", "inicio": "2027-06", "fin": "2027-08", "estado": "porEmpezar" }
  ],
  "casoChileno": { "elegido": null, "fuente": null, "fecha": null },
  "nodos": [
    { "id": "n-kant", "tipo": "autor", "titulo": "Kant", "aldea": "P1-S10", "creado": "2026-12-22", "auto": true },
    { "id": "n-rousseau", "tipo": "autor", "titulo": "Rousseau", "aldea": "P1-S10", "creado": "2026-12-22", "auto": true },
    { "id": "n-gattaca", "tipo": "obra", "titulo": "Gattaca", "aldea": "P1-S10", "creado": "2026-12-22", "auto": true },
    { "id": "7be0…", "tipo": "cambioDeOpinion", "titulo": "Sobre el destino en Edipo", "aldea": "P1-S01",
      "creado": "2027-01-05", "auto": false,
      "datos": { "antes": "", "ahora": "", "porque": "" } }
  ],
  "hilos": [
    { "id": "e4f5…", "de": "n-inquisidor", "a": "n-murallas", "frase": "Seguridad a cambio de libertad", "fecha": "2027-01-10" }
  ],
  "constelaciones": {
    "P1-B3": { "respuesta": "", "iluminadaEn": null, "exportadaEn": null },
    "P1-ENSAYO": { "respuesta": "", "iluminadaEn": null, "exportadaEn": null }
  },
  "preguntas": [
    {
      "id": "0c9d…", "texto": "¿Qué depende de mí según Epicteto?", "aldea": "P1-S04",
      "estado": "activa", "escalon": 2, "ultimoIntervaloDias": 3, "proxima": "2026-12-30",
      "historial": [{ "fecha": "2026-12-23", "resultado": "completa" }]
    }
  ],
  "siEntonces": [
    { "id": "c1d2…", "si": "un texto pesa más de 2 días", "entonces": "leo el resumen y voy a la obra",
      "dim": "estudio", "activo": true, "utilidad": [{ "semana": "2026-W52", "valor": "aMedias" }] }
  ],
  "woop": [
    { "id": "…", "deseo": "", "resultado": "", "obstaculo": "", "plan": "", "hito": "correo-profesor", "creado": "2026-12-20", "siEntoncesId": null }
  ],
  "escaleras": {
    "club": { "peldano": 0, "registros": [
      { "id": "…", "fecha": "2027-01-15", "peldano": 0, "ansiedadAntes": "6-7", "ansiedadMaxima": "4-5", "comoMeHable": "" }
    ] },
    "trabajo": { "peldano": 0, "registros": [] },
    "viaje": { "peldano": 0, "registros": [] }
  },
  "circuitoO": {
    "ruta": "B",
    "decision": { "fecha": "2026-12-20", "motivo": "Fines de febrero de 2028; ruta corta en el sur en marzo de 2027" },
    "ahorro": { "meta": 0, "movimientos": [{ "id": "…", "fecha": "2027-01-31", "monto": 30000 }] },
    "equipo": [{ "id": "…", "item": "Carpa", "listo": false }],
    "reservas": [{ "id": "…", "punto": "Serón", "estado": "verificar" }],
    "registroCoiron": false,
    "rutaCortaSur": { "aplica": true, "fecha": "2027-03-01", "precision": "mes", "hecha": false },
    "caminatasLargas": [{ "id": "…", "fecha": "2027-01-23", "minutos": 240, "pesoKg": 10, "desnivelM": 800 }]
  },
  "salidas": [
    {
      "id": "…", "fecha": "2027-01-23", "lugar": "Cerro La Cruz",
      "preparacion": { "rutaLegal": true, "registro": true, "hojaDeRuta": true, "mano": "verde", "deDia": true, "desnivelAcorde": true },
      "registro": { "hecha": true, "desnivelM": 1200, "nota": "" }
    }
  ],
  "montana": { "cursoInvernal": { "hecho": false, "fecha": null } },
  "cumbresReales": [
    { "id": "…", "nombre": "Cerro San Cristóbal", "fecha": "2026-11-01", "precision": "mes" },
    { "id": "…", "nombre": "Cerro El Carbón", "fecha": "2026-11-21", "precision": "dia" }
  ],
  "carrera": {
    "conversaciones": [{ "id": "…", "fecha": "", "con": "", "area": "terreno", "nota": "" }],
    "voluntariado": [{ "id": "…", "fecha": "", "lugar": "", "horas": 0, "nota": "" }],
    "postulaciones": [{ "id": "…", "fecha": "", "cargo": "", "organizacion": "", "estado": "enviada" }],
    "hitosTrabajo": [{ "id": "…", "titulo": "Postular a plan de invierno", "fechaSugerida": "2027-04", "hecho": false }],
    "decisionJunio": { "fecha": null, "camino": null, "motivo": "" },
    "preguntasAnio": [{ "id": "…", "pregunta": "¿Saco la licencia clase B?", "notas": "", "decididaEn": null }]
  },
  "articulo": { "correoProfesor": null, "versionCorregida": null, "envio": null },
  "logros": [{ "id": "…", "fecha": "2026-11-11", "texto": "Diccionario de Competencias oficial", "dim": "trabajo" }],
  "reparaciones": [{ "id": "…", "fecha": "", "quePaso": "", "queReparo": "", "queHagoDistinto": "" }],
  "cache": { "metrosGanados": 1240, "altitud": 1840, "tramoActual": 9, "linternaDestellos": 2 }
}
```

`planes.json` (estático):
```json
{ "id": "P1-S10", "plan": 1, "bloque": "P1-B2", "semana": 10, "tema": "Atreverse a pensar",
  "autores": ["Rousseau", "Kant"],
  "texto": "Rousseau, El contrato social, libro I; Kant, «¿Qué es la Ilustración?»",
  "obra": "Gattaca", "preguntaBloque": "Si todo tiene una causa, ¿qué significa que una acción sea mía?" }
```

**Comprobación del ejemplo:** la semana W52 tiene 3 Avancé (30) + 4 Algo (24) + 2 Pausa (6) + logro (10) + energía (5) = **75 m**. En `cache`, 1.240 m ganados → altitud 1.840 → tramo `floor(1240/150) + 1 = 9`, con San Cristóbal (880) y El Carbón (1.370) alcanzadas.

## 16. Arquitectura técnica (mínima)
- PWA con HTML, CSS y JS sin *framework* pesado. *Service worker* para usarla sin conexión y `manifest.json` (vertical, `es`).
- Sin servidor, sin cuentas, sin analítica ni rastreadores. Sin Web Speech API.
- **Pruebas unitarias:**
  - metros, destellos y luces desde los registros;
  - marca de agua;
  - repaso (incluidos dos "Costó" seguidos y la redistribución);
  - semana del plan desde `inicioPlan`;
  - semana ISO 2026-W53;
  - desbloqueo de peldaños;
  - topes, incluido el físico combinado;
  - exportación del Cierre;
  - migración v1 → v2.

## 17. Riesgos de abandono y mitigaciones

| Riesgo | Cuándo | Mitigación |
|---|---|---|
| Novedad agotada; mapa predecible | Semanas 6-10 | Biomas, pistas en la niebla, elección de luz, miradores ganados con ideas, contenido propio |
| Arranque en frío | Semana 1 | Primera apertura con aldeas previas, preguntas semilla y logros precargados (§14) |
| Recaída ("qué más da") | Cualquier momento | Reentrada sin cifras, semanas abiertas sin alerta, cola de repaso invisible |
| Cierre semanal como punto único de fallo | Enero-febrero de 2027 | Cierre exprés de 30 s, proyección diaria en la senda, temporada sin lectura |
| Doble registro con otras herramientas | Semanas 1-3 | El juego reemplaza a Expedición 2027 y a la Bitácora del pulgar (§18) |
| El registro se vuelve tarea | Mes 1-2 | Presupuesto de toques, chips de 1 toque, todo opcional |
| Inflar registros | Cualquier momento | Topes, tope físico combinado, nada preseleccionado |
| Fin de un plan | Abril y septiembre de 2027 | Paso especial en el mapa, torpedo para el ensayo, plan nuevo |
| Pérdida de datos | Siempre | `storage.persist()`, franja de respaldo a los 14 días, instantánea antes de importar |
| El juego alimenta la autocrítica | Siempre | Sin porcentajes ni juicios; "Reparar" termina en sí mismo |

**Revisión personal:** a las 2, 6 y 10 semanas. ¿Lo sigo abriendo? ¿Cuánto me toma el registro, medido? ¿Me dio ganas de leer o caminar? Si el uso cae, se revisa primero el costo de registro, después el contenido, y solo al final se agregan mecánicas.

## 18. Decisiones de Juan (20-12-2026)
| # | Tema | Decisión |
|---|---|---|
| 1 | Reemplazos | **Sí.** El juego reemplaza a Expedición 2027 (su historial está vacío: no hay nada que importar) y a la Bitácora del pulgar (§14). |
| 2 | Modo Protagonista | **Nada se integra.** Era solo contexto de lo que le servía. El banco social se arma con sus propios registros (§8). |
| 3 | Escalera social | **Ansiedad máxima durante, en 2 registros** (§9.3). |
| 4 | Notificación diaria | **Sí, opcional**: desactivada por defecto (§9.1). |
| 5 | Ruta del Circuito O | **B**: fines de febrero de 2028, con ruta corta en el sur en marzo de 2027 (§9.4). |

**PUNTO A REVISAR POR JUAN (abierto, no bloquea la programación):** qué puntos del itinerario del Circuito O se reservan, incluido si hay campamento en el Paso John Gardner. Se resuelve al reservar la temporada 2027-28 con el sistema oficial; mientras tanto, la lista de reservas es editable y cada punto viene marcado "verificar" (§9.4).

## 19. Registro de la revisión cruzada (v0.1 → v0.2)
Una ronda de revisión independiente con Gemini (Antigravity), con 27 observaciones. La reconciliación está en la respuesta a Juan del 20-12-2026. Los cambios principales:
- economía de luces calibrada;
- repaso corregido;
- "tramo" con un solo significado;
- elección de luz con pistas y miradores (puente C → A);
- nada preseleccionado;
- salida a cerro en dos momentos positivos;
- primera apertura;
- cierre exprés;
- rediseño de Hoy y del mapa vertical;
- dictado del teclado en vez de Web Speech;
- JSON con marca de agua, UUID y campos faltantes;
- cursos, hitos de trabajo, Foco del trimestre y mapa de 12 semanas integrados;
- citas corregidas en P1, P2 y P10.

## 20. Rediseño visual tras la primera prueba (20-12-2026)
Juan probó la etapa 1 y dijo que se veía como una pantalla de registro, no como un juego. Lo que le costó: pestañas vacías, cierre semanal escondido y demasiado texto. Eligió la dirección «el sendero al centro». Cambios:

- **Navegación:** Sendero · Semana · Atlas · Mochila, con íconos. Reemplaza a Hoy · Mapa · Atlas · Más.
- **Sendero = pantalla principal:** el mapa (antes etapa 2) se adelantó. Barra superior con altitud, destellos hacia la próxima luz (3 puntos) y barra hacia el campamento. Botón grande **＋** que abre la hoja de registro.
- **Registro:** «Cómo amanezco» paso a paso y fichas con ícono en una cuadrícula de 4 columnas. Cada ficha muestra los destellos que da; al tocarla aparece «Deshacer». Al cerrar la hoja, las luces nuevas despejan casillas con animación.
- **Mapa:** tramo de 6 × 6 casillas. Una casilla por fila es la senda, siempre visible, y las otras **30** tienen niebla con pista. Las luces se reparten entre dimensiones en proporción a lo registrado en los últimos 7 días. Si la dimensión elegida no tiene casillas en el tramo, se busca en el siguiente. La línea punteada muestra los metros proyectados de la semana. Cada campamento ofrece elegir 1 de 3 recuerdos.
- **Fragmentos:** salen solo de METAS.md (metas, reglas, planes e itinerario del O marcado «verificar»). No se usan datos externos sin verificar.
- **Semana:** Cierre y Progreso juntos en una misma pestaña, con dos pestañas internas. El Cierre en texto se exporta desde Progreso.
- **Atlas:** cada bloque es una constelación con una estrella por semana. Tocar una estrella muestra el texto, la obra y la pregunta, y permite fijarla como aldea en curso.
- **Mochila:** mosaico con logros, escaleras, si-entonces, reparar, recuerdos, respaldo, ajustes y teoría.

## 21. Expedición por turnos (v2, corregida tras la revisión de Gemini del 21-12-2026)
Juan pidió un juego de verdad: desafío, ingenio y ganas de explorar, al estilo souls pero **sin perder lo acumulado** (regla 1). Eligió la expedición por turnos, con **lo real como combustible**. Esta versión reemplaza el mapa de luces de §5 y §20: el tablero de la expedición **es** el Sendero.

### 21.1 Bucle y base
```
Vida real (lo diario) ──► ⚡ energía ──► intentos por turnos: de refugio en refugio hasta ⛺
Hábitos acumulados    ──► 🎒 equipo  ──► atajos y obstáculos que se pueden cruzar
Cierre semanal        ──► 📏 metros  ──► altitud, bioma (qué terrenos salen) y un mirador
```
- **Base empírica:** el desafío ajustado a la habilidad, con retroalimentación inmediata y metas claras, sostiene la sensación de competencia (Ryan, Rigby y Przybylski, 2006) y es una condición del flujo (Csikszentmihalyi, 1990). **Alcance:** ese estudio explica por qué un juego motiva, no que esa motivación pase a los hábitos reales. Por eso el juego solo se alimenta de lo real, y los hábitos siguen teniendo su propio valor (metas de METAS.md).
- **Hipótesis de diseño, a probar en el uso:**
  - que fallar sin perder lo acumulado mantenga el desafío;
  - que la metáfora hábito → capacidad (fuerza → cuerda) refuerce los hábitos.
- **Contra el reemplazo (límite de Brawl Stars):** hay **3 intentos por día**, cada uno de 1 a 2 minutos. Todo el ⚡ viene de acciones registradas; no hay bono por abrir la app.

### 21.2 Recursos
| Recurso | Cómo se gana | Reglas |
|---|---|---|
| ⚡ Energía | 1 destello = 1 ⚡ (tabla §7.4). | `disponible = max(0, ganada − gastada)`. La **ganada** se recalcula desde los registros; la **gastada** es lo confirmado al llegar a un refugio. Si borras un registro pasado, la disponible baja (mínimo 0), pero lo ya recorrido no se deshace (marca de agua). |
| 💪 Aguante | Por intento: `min(10, ⚡ disponible)`. | Es el límite de cada intento. Ahí está el puzzle: llegar al próximo refugio con 10 ⚡ o menos. |
| 🎒 Equipo | Contadores **acumulados** de acciones registradas desde que empezaste a usar la app. Las aldeas previas no cuentan, igual que en la primera apertura. | Es permanente. |
| 📏 Metros | Cierre semanal (§4). | Dan altitud y bioma, y **cada semana cerrada regala un mirador**: despeja toda la niebla del tramo actual una vez. **No hay muro por metros**: el avance entre tramos depende solo de jugar. Así la pausa elegida no se vuelve un obstáculo (reglas 2 y 6). |

**Equipo:**
| Ítem | Requisito acumulado | Efecto exacto |
|---|---|---|
| 🪢 Cuerda | 6 sesiones de fuerza | El río se puede cruzar y cuesta 2 |
| 🥢 Bastones | 3 caminatas largas | El pedrero cuesta 1 |
| ⛏️ Piolet | 2 salidas a cerro | La grieta se puede cruzar y cuesta 2; la nieve cuesta 2 |
| 🔦 Frontal | 7 noches de sueño registradas | Visión de radio 2 |
| 🧭 Brújula | 3 aldeas distintas visitadas | Muestra a través de la niebla dónde están los refugios y los fragmentos |
| 📻 Radio | 1 conversación informativa o voluntariado | Pronóstico exacto (sin radio: rango visible de filas y turnos) |
| ⛺ Carpa | $50.000 acumulados en Ahorro O | Una vez por tramo convierte tu casilla (no expuesta) en refugio. Cuesta 1 ⚡ |
| 🤝 Compañía | Peldaño 2 en cualquier escalera | El primer paso de cada intento es gratis, salvo que sea río o grieta |

- Más adelante en 2027 habrá un **nivel 2** de cada ítem, al doble del requisito. Por ejemplo, la cuerda 2 haría que el río cueste 1. Así hay herramientas nuevas en el segundo semestre.

### 21.3 Tablero (motor)
- **Tamaño:** 6 columnas × 8 filas, en coordenadas *odd-r* (las filas impares se desplazan media casilla a la derecha). La fila 0 está abajo. En 344 dp útiles, cada hexágono mide unos 53 dp, por sobre los 48 dp mínimos para el dedo.
- **Inicio** (columna 2, fila 0) = campamento anterior. **Meta** (columna 3, fila 7) = ⛺ o la cumbre.
- **Refugios 🛖:** 2 por tramo, uno en la fila 3 y otro en la fila 5 (columna según la semilla). Nunca sobre un obstáculo.
- **Terrenos:** 6 distinguibles en el celular.

  | Terreno | Costo | Expuesto |
  |---|---|---|
  | 🟫 Senda / pasto | 1 | No |
  | 🪨 Pedrero / bosque | 2 (1 con bastones) | No |
  | 🏔️ Cresta | 2 | Sí |
  | ❄️ Nieve | 3 (2 con piolet) | Sí |
  | 🌊 Río | Requiere cuerda; cuesta 2 | No |
  | 🕳️ Grieta | Requiere piolet; cuesta 2 | No |
  | ⬛ Roca | Infranqueable | No |

  El sendero conocido **nunca** permite cruzar un río o una grieta sin el ítem: solo baja a 1 el costo de los terrenos que ya se pueden pisar.
- **Revelación progresiva:**
  - tramo 1: senda, pedrero y roca, sin clima ni equipo;
  - tramo 2: aparece el río, con un vado de pedrero, y el clima;
  - desde el tramo 3: grietas, nieve, cresta y mochila de 3 espacios.

  Los biomas cambian las proporciones: más nieve en alta montaña y más cresta en la estepa.
- **Fragmentos ✨:** 3 por tramo, en casillas que se pueden pisar. Se guardan al pisarlos, aunque el intento falle, y **no dan ⚡** (no se busca fallar a propósito).
- **Generación** (determinista con la semilla `travesia-<tramo>-<intentoDeGeneración>`), en este orden de verificación:
  1. Cada segmento (inicio → refugio 1 → refugio 2 → meta) debe poder hacerse **sin equipo** con costo ≤ 10 y no ser trivial: el costo mínimo es ≥ 6.
  2. Desde el tramo 3, al menos un segmento debe tener un atajo ≥ 25 % más barato usando hasta 3 ítems.
  3. Si no se cumple, se prueba la semilla siguiente (hasta 50 veces).

### 21.4 Intento (turnos)
1. **Parte del tramo** (siempre visible arriba): clima pronosticado y obstáculos ya vistos. Desde el tramo 3, antes de cada intento se eligen hasta 3 ítems de la mochila.
2. **Planificar:**
   - Tocar una casilla muestra una banda fija con su terreno, costo, si es expuesta y el turno de llegada, y **traza la ruta más barata** hasta ella por casillas visibles.
   - Una casilla con niebla adyacente a la ruta se puede agregar: su costo se conoce al llegar. Si resulta infranqueable, la ruta se detiene antes **sin costo**.
   - Tocar una casilla que ya está en la ruta la recorta hasta ahí. Hay botones de 56 dp: **Deshacer paso** y **Limpiar**.
3. **Avanzar:** cada casilla es un turno. Se paga del aguante, se revela la visión y se evalúa el clima. Si no alcanza el aguante, la ruta se detiene.
4. **Clima** (depende del tramo y del número de intento dentro del tramo, **no de la fecha**, para que no convenga esperar otro día):
   - tramo 1: despejado;
   - desde el tramo 2: despejado 50 %, viento 20 % (cresta +1), niebla 15 % (visión −1, mínimo 1) y tormenta 15 %;
   - en las cumbres, tormenta siempre.

   La **tormenta** afecta 2 filas desde el turno T (entre 4 y 6) hasta el final del intento. Sin radio se ven el rango de filas ± 1 y el turno ± 1.
5. **Llegar a un refugio:** el progreso queda fijo, el ⚡ gastado se confirma y las casillas pisadas pasan a ser sendero conocido. Puedes seguir en el mismo intento con el aguante que te quede.
6. **Fallar** (terminar un turno en una casilla expuesta dentro de la tormenta, quedarte sin aguante antes de un refugio, o tocar «Volver al refugio»):
   - vuelves al último refugio;
   - **se te devuelve todo el ⚡** gastado desde ahí;
   - **se conserva lo que viste** y los fragmentos;
   - lo pisado no se vuelve sendero conocido.

   Gastas 1 de los 3 intentos del día. Nada de días anteriores se deshace.
7. **Pista:** después de 3 fallos en el mismo segmento (aunque sea el mismo día), se ofrece marcar la ruta segura más barata que permite tu equipo. Es opcional.
8. **Llegar a ⛺:** se muestra con qué subiste ("Este tramo lo subiste con 6 sesiones de fuerza, 2 lecturas y 1 conversación": las acciones reales del período), eliges un recuerdo (§5.3) y empieza el tramo siguiente.

### 21.5 Cumbres e insignias
- **Cumbres:** cada 4 tramos (aproximadamente una por mes), con tormenta segura, más grietas y nieve. Llevan nombres de tus hitos: tramo 4 San Cristóbal, 8 El Carbón, 12 La Cruz, 16 Sierra de Ramón y 20 Paso John Gardner, en ciclo.
- **Insignias de hitos reales** (correo al profesor, envío del artículo, Cerro La Cruz real, curso invernal, decisión de junio): son **solo conmemorativas**, se ven en la Mochila y no dan ⚡. Siguen P10.

### 21.6 Reconciliación con secciones anteriores
| Antes | Ahora |
|---|---|
| Mapa de luces 6 × 6 y `modoLuz` (§5, §20) | Reemplazados por el tablero de la expedición. El Sendero muestra el tramo actual. |
| Barra superior con 3 puntos de luz | ⛰️ altitud · ⚡ disponible · tramo con refugios alcanzados (0/2) |
| Miradores del Atlas (§6.5) | Iluminar una constelación da un mirador (despeja el tramo actual). Lo mismo cada semana cerrada. |
| Aldeas y Ruta del O en el mapa | Se ven en el Atlas y en la Mochila. El tablero solo muestra el tramo. |
| Fragmentos ya descubiertos (v0.2) | Se conservan en Mochila › Recuerdos. |

### 21.7 Migración v2 → v3
- `expedicion = { tramo: 1, refugio: 'inicio', intentosHoy: {fecha, usados}, gastado: 0, vistas: [], pisadas: [], fragmentos: [], carpas: {}, fallosSegmento: {}, miradoresUsados: [] }`.
- El ⚡ ganado incluye todos los destellos anteriores.
- `hexRevelados` queda solo como historial de fragmentos.

## 22. Claridad (pedido de Juan, 21-12-2026)
- **Hoja de registro con títulos:**
  - **"¿Cómo amaneces?"**;
  - **"¿Qué hiciste hoy?"**, con fichas que llevan un subtítulo (por ejemplo, Fuerza = "sesión BodBot" y Ahorro O = "plata para el Circuito O");
  - **"Para mañana"** ("Cerro mañana" = sugiere descanso el viernes; "Día importante mañana" = dormir temprano).
- **Renombres:**
  - "Peldaño" → **"Ejercicio social"**;
  - "Cierre para la consolidación" → **"Resumen para tu consolidación (días 1 y 15)"**;
  - en Semana, el encabezado pasa a ser **"¿Cómo te fue esta semana en cada área?"**.
- **Ayuda "?"** en cada pantalla: una hoja corta que explica qué es cada cosa, cómo se registra y qué da en el juego.
- **Tarjeta "📌 Esta semana"**: una hoja que se abre desde el Sendero (no ocupa el mapa). En el Atlas solo muestra lectura y cursos. Muestra solo la escalera social en uso, no las tres. Contenido:
  - el texto y la obra de la aldea en curso;
  - el próximo ejercicio social de cada escalera;
  - el módulo de curso que toca;
  - el próximo paso de LinkedIn;
  - el foco del trimestre.

## 23. LinkedIn (meta nueva, 21-12-2026)
- Va dentro de la dimensión **Trabajo**, con una checklist editable. Pasos propuestos (Juan los confirma o cambia):
  1. foto profesional;
  2. titular;
  3. extracto "Acerca de";
  4. experiencia de la práctica con logros concretos (Diccionario de Competencias, 9 perfiles de cargo, Protocolo de Reclutamiento);
  5. formación y tesina;
  6. aptitudes;
  7. una publicación sobre un aprendizaje de la práctica (opcional; apoya su meta de ser la cara visible de su trabajo).
- Ficha **"LinkedIn"**: cada paso hecho da +2 ⚡, con un tope de 2 pasos por día. Cuenta como acción de Trabajo para la sugerencia semanal.
- El paso 7 (publicar) se acompaña de "¿cómo me hablé después?" y de un si-entonces sugerido: "Si me tienta revisar reacciones, cierro LinkedIn: el logro era publicar".
- **Sin métricas de visitas, reacciones ni seguidores** (regla 7).

## 24. Tareas semanales de cursos
- Cada curso tiene una lista de **módulos** editable: título, semana sugerida y estado.
- Valores iniciales:
  - marco lógico: 13 semanas, de marzo a mayo;
  - *Social Psychology* (Plous): el número de módulos lo confirma Juan con el temario de Coursera.
- La tarjeta "Esta semana" muestra el **próximo módulo sin terminar**, en orden y nunca por fecha obligatoria, así que no hay atrasos.
- La ficha diaria "Curso" (+2 ⚡) registra que estudiaste. "Marcar módulo terminado" es un botón aparte.
- Si no hay un curso vigente, la ficha y la fila del curso no aparecen.

## 25. Simplificación y módulos nuevos (25-12-2026)
Juan probó la expedición v2 y no entendió intentos, aguante, repliegue ni turnos. Decidió simplificarla y agregar módulos nuevos.

### 25.1 Expedición simplificada (reemplaza §21.2 a §21.4)
- **Energía = pasos:** ⚡ disponible = ganada − gastada. Cada paso descuenta su costo. Sin intentos, sin aguante, sin devoluciones.
- **Quedas donde te detienes.** Lo pisado pasa a ser sendero conocido (cuesta 1).
- **Siempre visible:** cuánto falta para la meta. Es una estimación: lo visible con su costo real y la niebla a 2 por casilla. Si alcanza, se dice "¡Te alcanza para llegar!".
- **Clima del día** (por tramo y fecha):
  - despejado;
  - viento (cresta +1);
  - niebla (visión −1);
  - tormenta: la cresta y la nieve no se pueden pisar ese día, salvo con carpa.

  Esperar un día es una estrategia válida, sin castigo.
- **Equipo:** siempre activo, sin mochila. Los efectos de radio, carpa y compañía cambiaron:
  - radio: muestra el clima de mañana;
  - carpa: permite pisar terreno expuesto con tormenta;
  - compañía: el primer paso de cada día es gratis.
- **Refugios:** hitos del buen camino. La meta ⛺ cierra el tramo con un resumen y un recuerdo.
- Se quitaron la pista, la mochila y la carpa como refugio.

### 25.2 Claridad
- **Tema:** claro, oscuro o automático en Ajustes.
- **Circuito O:** una sola ficha con opciones (ahorro, equipo, reservas, informarme).
- **Pregunta de la mañana:** cambia según la hora ("¿Cómo amaneces?" o "¿Cómo amaneciste?").
- **Reparar:** se explica dentro de la hoja.

### 25.3 Módulos nuevos (contenido en \`js/contenido.js\`, fuentes verificadas el 25-12-2026)
- **Atlas › Planes:** dos planes nuevos a tu ritmo.
  - Plan 3, Torres del Paine (8 semanas): nombre, pueblos originarios, colonización y exploración, geología, glaciar Grey, fauna, incendios y reserva de la biosfera. Cada semana enlaza su fuente.
  - Plan 4, Inglés (8 semanas): escuchar, leer y escribir sobre la propia área, y hablar.
- **Atlas › Pensar:** una pregunta difícil al día, con un "método" (contraejemplo, contrafactual, steelman, niveles de análisis…). Las respuestas se guardan y se pueden volver a pensar. Se pueden agregar preguntas propias. Responder da +2 ✦ una vez al día (dimensión Estudio).
- **Atlas › Mirarme:** introspección por temas tomados de METAS.md (voz autocrítica, mirada externa, ser la cara visible, curiosidad u obligación, descanso y ansiedad), más los temas propios de Juan. Es privado, sin puntaje ni análisis. Da +2 ✦ una vez al día (dimensión Social y autopercepción).
- **Mochila › Explorar caminos:** cursos en línea, diplomados en Chile y caminos laborales afines a "reconocer patrones estructurales". Cada uno tiene botones de búsqueda en vivo (LinkedIn, Coursera, portales chilenos). Un curso se puede agregar a "Mis cursos".
- **Recomendaciones en tiempo real dentro de la app:** no se implementan, porque requerirían un servidor y enviar datos fuera del teléfono. Se reemplazan por búsquedas en vivo con enlaces y por la investigación que hace Claude cuando Juan la pide.

## 26. Criterio de montaña: vivac, provisiones, riesgo y coraje (pedido de Juan, 25-12-2026)
Juan quiere entrenar su criterio de montañista y su gestión de riesgos. Pide:
- un vivac realista que pueda salir mal;
- diferencia entre un viaje bien preparado y uno en que se pasa mal (agua, comida, equipo, experiencia);
- pisar terreno peligroso con tormenta si lo decide, con consecuencias;
- estimaciones con incertidumbre;
- desarrollar coraje (decidir lo que sí es capaz de hacer) sin temeridad.

### 26.1 Regla 1 reinterpretada (decisión explícita de Juan)
Las pérdidas existen **solo dentro de la expedición** y como consecuencia de decisiones de montaña. Lo que se puede perder:
- provisiones;
- fuerzas;
- posición dentro del tramo (volver al último refugio).

**Nunca** se pierden:
- metros;
- destellos ganados;
- equipo ganado;
- fragmentos;
- recuerdos;
- registros reales.

No hay rachas. Fallar en la vida real sigue sin castigo. La pérdida en el juego enseña criterio; no castiga hábitos. Un ajuste permite **Consecuencias: realistas / suaves** (en suaves, las pérdidas se reducen a la mitad).

### 26.2 Recursos nuevos
| Recurso | Qué es | Reglas |
|---|---|---|
| 💪 Fuerzas (0-10) | La condición física en la expedición | Un refugio o un campamento las restaura a 10. Con 3 o menos, cada paso cuesta +1 ("agotado"). Con 0 hay **evacuación**: vuelves al último refugio y pierdes las provisiones que llevabas. |
| 💧 Agua y 🍫 comida | Raciones en la mochila (0-4 cada una) | Se cargan gratis en refugios, en el inicio y en campamentos ("Abastecerte"). Cada día que caminas consume 1 de cada una. Sin agua: −2 fuerzas. Sin comida: −1. |
| ⚖️ Peso | agua + comida | Con 6 o más ("mochila pesada"), cada paso cuesta +1. Es un dilema real: cargar más es más seguro pero más caro. |
| 🧭 Oficio (nivel 0-3) | Experiencia acumulada | Sale de salidas a cerro reales (×2), caminatas largas (×1), tramos completados (×1) y buenas decisiones registradas (×1). Nivel = puntos ÷ 6, con máximo 3. Reduce el riesgo y la incertidumbre. |

### 26.3 Estimaciones con incertidumbre
- "Cuánto falta" pasa a ser un **rango**: lo visible cuenta su costo real; cada casilla con niebla vale entre 1 y 3. Se muestra "faltan entre X e Y ⚡".
- La brújula y el oficio estrechan el rango (la niebla pasa a valer entre 1,5 y 2,5).
- Así, a veces sabes exactamente cuánto te falta y otras no. Eso es la aventura.

### 26.4 Clima a tu criterio
- **Tormenta:** la cresta y la nieve **se pueden pisar**, pero cada paso ahí cuesta +1 y tiene un riesgo de "golpe": −3 fuerzas y te detienes.
  - Probabilidad: 50 % − 10 % por nivel de oficio, con un mínimo de 15 %.
  - La carpa no evita el riesgo; solo sirve para el vivac.
  - Antes de caminar se muestra el riesgo: con radio, en porcentaje; sin radio, como "alto / medio / bajo".
- **Viento:** la cresta cuesta +1 y tiene un 15 % de golpe (−2 fuerzas).
- El resultado es determinista (por fecha y casilla): no se puede repetir la tirada recargando la app.

### 26.5 Vivac
- Botón **"Armar vivac aquí"** cuando no estás en un refugio. Si cierras el día lejos de un refugio sin armarlo, al volver se resuelve como **vivac improvisado** (−2 a la calidad).
- **Calidad** = suma de:
  - terreno: bosque/pedrero 🌲 +2 (reparo), senda 0, cresta −2, nieve −3; no se puede sobre río, grieta ni roca;
  - clima: tormenta −3, viento −1;
  - equipo: carpa +3;
  - oficio: +1 por nivel;
  - comida: +1 si llevas, −1 si no.
- **Resultado:**

  | Calidad | Resultado | Efecto |
  |---|---|---|
  | 3 o más | Buen vivac | +1 fuerzas |
  | De 0 a 2 | Vivac duro | −1 fuerzas y −1 comida |
  | Menos de 0 | Mala noche | −3 fuerzas, −1 agua y −1 comida |

- **Vista previa:** antes de armarlo se ve el pronóstico de calidad. Con oficio 2 o más es exacto; con menos, aproximado ("probablemente duro"). Leer el terreno es el aprendizaje.
- La noche se resuelve la siguiente vez que abres la app en otro día, con una tarjeta que dice cómo fue.

### 26.6 Coraje calibrado
- **Antes de una decisión riesgosa** (pisar terreno expuesto con tormenta, caminar agotado o con la mochila vacía), una hoja pregunta en 1 toque: "¿Qué tan riesgoso lo sientes? (1-5)". Después se muestra el **riesgo real** estimado con tu equipo, tus fuerzas y tu oficio, y decides.
- **Registro de calibración:** queda guardado lo que sentiste, el riesgo real y lo que pasó. En Mochila › Bitácora se ve el patrón, por ejemplo: "En 5 decisiones sentiste riesgo alto cuando era bajo: tiendes a subestimar tu capacidad", o lo contrario.
- **Puente a la vida real:** desde la bitácora se abre Mirarme › "Decisiones que no tomo", un tema nuevo: algo que eres capaz de hacer y no decides por falta de confianza.
- **Base:** la calibración (contrastar la confianza subjetiva con resultados) mejora el juicio (Tetlock y Gardner, 2015, *Superforecasting*); la exposición gradual y la evaluación de la amenaza frente a los recursos propios corresponden al modelo de evaluación cognitiva (Lazarus y Folkman, 1984). Que esto mejore el criterio real de montaña es una **hipótesis**.

### 26.7 Bitácora de criterio (revisión después de actuar)
- Tras una evacuación, una mala noche, un golpe de tormenta o un tramo completado, se ofrece una revisión opcional de 3 preguntas:
  1. ¿Qué viste?
  2. ¿Qué decidiste y por qué?
  3. ¿Qué harías distinto?

  Es la revisión después de la acción que se usa en montañismo y en equipos de alto riesgo. Completarla suma 1 punto de oficio, con un máximo de 1 por día.

### 26.8 Recompensas (respuesta a "¿qué recompensa hay?")
- **Ya existían:** altitud y cumbres, equipo ganado con hábitos, fragmentos de tus metas, recuerdos de campamento, el mirador semanal y el resumen "lo subiste con…".
- **Nuevas: insignias de criterio** (conmemorativas, en Mochila):
  - Buen vivac: el primer vivac de calidad alta.
  - Cumbre limpia: llegar a una meta con fuerzas ≥ 7 y provisiones.
  - Leíste el cielo: en un día de tormenta, avanzaste 3 casillas o más sin pisar terreno expuesto.
  - Supiste volver: retroceder voluntariamente a un refugio con fuerzas ≤ 4. **Volver también es de montañista.**
  - Coraje calibrado: decidir avanzar sintiendo riesgo alto cuando el riesgo real era bajo, y lograrlo.
- **Nivel de oficio visible:** Novato, Excursionista, Montañista, Guía.

### 26.9 Reparar sin depender de darse cuenta
Juan advierte que, si su autocrítica está normalizada, solo anotaría lo extremo. Se agregan dos detectores suaves:
1. **Cada noche, 1 toque opcional:** "¿Te hablaste con dureza hoy?" (No / Un poco / Bastante). Con "Bastante" se ofrece Reparar. Con el tiempo se ve la frecuencia sin necesidad de recordar ejemplos.
2. **Chequeo semanal de patrones** en el cierre (opcional): marcas cuáles de estas formas de hablarte notaste esta semana, cada una con un ejemplo:
   - todo o nada;
   - descontar lo positivo;
   - "debería";
   - etiquetarte ("soy un…");
   - catastrofizar;
   - leer la mente;
   - compararte.

   Son distorsiones cognitivas descritas en la terapia cognitiva (Beck, 1979; Burns, 1980). Ver ejemplos ayuda a reconocer lo que ya parece normal. No se puntúa.

### 26.10 Mañana y noche separados
- **Mañana:** "Energía al despertar" (se mantiene).
- **Desde las 17:00:** el paso "¿Cómo estuvo tu día?", con el ánimo del día (1-5), una nota opcional y la pregunta de dureza (§26.9). Ninguno sobrescribe al otro.

### 26.11 Explorar: opción B
Juan prefiere las búsquedas en vivo con botones (ya implementado en Explorar caminos).

### 26.12 Correcciones tras la revisión de Gemini y especificación final (reemplaza lo que contradiga a §26.2-§26.9)
- **Progresivo y opcional:**
  - el criterio de montaña se activa desde el **tramo 2**;
  - el tramo 1 es solo caminar;
  - en Ajustes: **Expedición: simple (§25) / criterio de montaña** y **Consecuencias: realistas / suaves** (en suaves, las pérdidas de fuerzas se dividen por 2, redondeando hacia arriba).
- **Provisiones diferenciadas:**
  - 💧 agua (0-3): se **rellena gratis** al pisar o pasar junto a un río 🌊, así que planificar la ruta por el agua aliviana la mochila;
  - 🍫 comida (0-3): solo en refugios, el inicio y los campamentos, y **cuesta 1 ⚡ por ración** (así perderla tiene sentido);
  - mochila pesada con agua + comida **≥ 5**: +1 ⚡ por paso.
- **Consumo por jornada de marcha, no por día del calendario:** cada 4 pasos fuera de un refugio se consume 1 💧 y 1 🍫. Sin agua: −2 fuerzas. Sin comida: −1. El contador vuelve a 0 en cada refugio.
- **Evacuación** (fuerzas en 0):
  - vuelves al último refugio con 5 fuerzas;
  - **pierdes las provisiones** que llevabas;
  - descansas hasta el día siguiente.

  El ⚡ ya gastado en pasos no se devuelve: es el esfuerzo invertido, como en la montaña real. Los destellos ganados (el historial) no cambian. **PUNTO A REVISAR POR JUAN:** si esto se siente como castigo, se puede devolver la mitad.
- **Vivac sin castigo por olvido:**
  - no hay penalización por cerrar la app sin armarlo, y como máximo se resuelve **1 noche** por cada vuelta, sin importar los días que pasaron;
  - "Armar vivac aquí" da **+1 de preparación** (es una recompensa, no una multa evitada);
  - para un buen vivac hacen falta al menos 1 💧 y 1 🍫, y la recuperación en vivac llega hasta 7 fuerzas como máximo (las 10 solo en refugios).
- **Calidad del vivac:**
  - terreno: bosque 🌲 +2 (el terreno de costo 2 pasa a llamarse **Bosque**), senda 0, cresta −2, nieve −3;
  - clima: tormenta −3, viento −1;
  - carpa: +3, **anulado en cresta o nieve con tormenta** (el terreno manda sobre el equipo);
  - oficio: +1 por nivel;
  - comida: +1 si llevas, −1 si no;
  - agua: −1 si no llevas.
- **Riesgo con tormenta:** 45 / 35 / 25 / 15 % según el nivel de oficio. Viento en cresta: 15 %. Un golpe resta fuerzas (3 con tormenta, 2 con viento) y detiene la ruta.
- **Oficio:**
  - puntos: salidas a cerro reales ×2, caminatas largas ×1, tramos completados ×1, revisiones de la bitácora (1 por día, con un máximo de 6 en total);
  - niveles: Novato, Excursionista, Montañista y **Andinista**, que exige además 4 salidas reales o más.
- **Coraje calibrado, trasladado a la vida real** (dentro del tablero no se calibra la imprudencia):
  - en Mirarme › "Decisiones de coraje" anotas algo que eres capaz de hacer y no decides, con lo difícil que lo sientes (1-5);
  - al hacerlo marcas cómo fue en la práctica (1-5) y ganas +2 ✦;
  - un resumen **descriptivo**, sin etiquetas: "Antes lo sentiste en promedio X; en la práctica fue Y. ¿Qué te dice eso?".
  - Es una adaptación libre de la idea de calibración del juicio (Tetlock y Gardner, 2015) y de las experiencias de dominio (Bandura, 1977).
- **Bitácora de criterio:** 4 preguntas.
  1. ¿Qué viste?
  2. ¿Qué decidiste y por qué?
  3. **¿Qué salió bien?**
  4. ¿Qué harías distinto?
- **Detector de autocrítica:**
  - cada noche, la **prueba del amigo**: "¿Hoy te dijiste algo que no le dirías a un amigo en tu situación?" (No / Algo parecido / Sí);
  - se ofrece Reparar con "Sí", o si "Algo parecido" se repite 3 días seguidos;
  - el chequeo semanal usa lenguaje cotidiano y cierra con "¿En qué momento te trataste con trato justo esta semana?";
  - el resumen cuenta las veces que **lo notaste**, nunca fallas.
- **Referencias corregidas:**
  - distorsiones cognitivas: Beck, Rush, Shaw y Emery (1979) y Burns (1980), más «compararme», que es una adición propia;
  - exposición gradual: Wolpe (1958) y Craske et al. (2014), no Lazarus y Folkman;
  - Lazarus y Folkman (1984) solo para la evaluación de amenaza frente a los recursos propios.

## 27. Exigencia creciente y conexión Sendero ↔ vida real (pedido de Juan, 25-12-2026)
Decisiones de Juan:
- la evacuación no devuelve ⚡;
- el criterio de montaña se activa desde el tramo 1;
- el inglés se mide con Duolingo (nivel 104,5, sube unos 0,1 cada 2 días);
- presupuesto para cursos: $200.000 en total y solo cursos, no diplomados.

### 27.1 Retos de campamento (exigencia creciente)
- Cada ⛺ tiene un **reto de la vida real** de 2 condiciones. Para **entrar al tramo siguiente**, el reto tiene que estar cumplido. Llegar al ⛺, elegir el recuerdo y explorar no dependen del reto.
- **Las condiciones crecen con el número de tramo (n)** y rotan entre áreas según el foco del trimestre:

  | Área | Condición |
  |---|---|
  | Social | Estar en el peldaño ≥ min(5, ⌊n/2⌋) de alguna escalera, o tener ≥ ⌈n/2⌉ ejercicios sociales registrados desde que empezó el tramo |
  | Carrera | Haber acumulado ≥ min(3, ⌈n/3⌉) conversaciones informativas (meta de METAS: 3) |
  | Fuerza | Tener ≥ min(6, 2 + ⌊n/2⌋) sesiones de fuerza en los últimos 14 días |
  | Lectura | Haber visitado ≥ n aldeas desde que empezaste a usar la app (no cuentan las previas) |
  | LinkedIn | Tener ≥ min(total, n) pasos hechos |
  | Circuito O | Haber ahorrado ≥ $15.000 × n en total |
  | Inglés | Haber subido el nivel de Duolingo +0,3 × n sobre el inicial |
  | Montaña | Tener ≥ ⌈n/2⌉ salidas a cerro reales |

- Las condiciones se calculan desde los registros. No hay rachas. Una condición cumplida queda cumplida (marca de agua por tramo).
- **En la misma pestaña:** el Sendero muestra "🎯 Reto para cruzar el ⛺: 1/2", con cada condición, su avance y un botón directo para registrarla o ir a hacerla (por ejemplo, "Registrar ejercicio social" abre esa hoja).
- **Datos honestos:** debajo del reto se lee "Marca solo lo que hiciste de verdad: el reto está para que crezcas, no para cumplirlo en el papel".
- **Riesgo, asumido por decisión de Juan:** un muro presiona. Se mitiga con condiciones que dependen de lo hecho (nunca de "Avancé" en el cierre semanal) y con la opción de **cambiar una condición por otra del mismo nivel**, una vez por tramo, si no aplica a su momento de vida.
- **Base:** la teoría de establecimiento de metas (Locke y Latham, 2002) muestra que las metas específicas y desafiantes, con retroalimentación, mejoran el desempeño más que "haz lo que puedas"; la dificultad creciente mantiene el desafío ajustado a la habilidad.

### 27.2 Claridad del Sendero
- **Barra superior con nombres:** "⛰️ 600 m altitud", "⚡ 10 energía", "⛺ 9–21 para llegar".
- **Línea de criterio con nombres:** "💪 Fuerzas 10/10 · 💧 Agua 3 · 🍫 Comida 1". Tocarla abre "¿Qué es esto?": de dónde sale cada cosa (el agua en ríos y refugios, la comida en refugios por 1 ⚡, las fuerzas se recuperan en refugios).
- **Primera vez en el Sendero:** un recorrido de 4 tarjetas: meta, energía, provisiones y fuerzas, y reto del campamento.

### 27.3 Otros ajustes
- **Inglés:**
  - el plan 4 sale del Atlas;
  - nueva ficha **🦉 Duolingo** (+2 ✦, una vez al día) con un campo opcional para el nivel;
  - en Esta semana: "Inglés: nivel X; al ritmo actual llegas a Y en un mes".
- **Atlas:** se puede marcar **cualquier semana** como hecha. La obra o la serie de cada aldea se presenta como **opcional** ("basta un capítulo, un resumen o saltarla").
- **Explorar caminos:** solo cursos, con precio visible y filtro "hasta $200.000". Se quitan los diplomados.
- **Exportar reflexiones:** un archivo .md con las respuestas de Pensar (y, si Juan lo marca, Mirarme), para su memoria del proyecto.
- **Zona de pruebas en Ajustes:**
  - "Borrar lo registrado hoy";
  - "Reiniciar la expedición".

  Ambas piden confirmación.

### 27.4 Retos corregidos tras la revisión de Gemini (reemplaza la tabla de §27.1)
- **Se cuenta solo lo hecho desde que empezó el tramo**, no acumulados multiplicados por n. Así no se pueden cumplir varios tramos de antemano ni hay metas imposibles.
- **Nivel:** sube cada 3 tramos (inicial, medio, alto, experto) con tope. Metas por área (nivel 0 a 3):

  | Área | Cuenta | Meta por nivel |
  |---|---|---|
  | Social | ejercicios sociales o decisiones de coraje | 1, 2, 2, 3 |
  | Carrera | conversación, voluntariado o postulación | 1, 1, 2, 2 |
  | Fuerza | fuerza, caminata larga o cerro | 2, 3, 4, 4 |
  | Lectura | aldea o pregunta difícil | 1, 2, 2, 3 |
  | LinkedIn | pasos (solo si quedan pendientes) | 1, 1, 2, 2 |
  | Circuito O | ahorro, equipo o reservas, por hitos y no por monto | 1, 1, 2, 2 |
  | Inglés | días distintos de Duolingo | 2, 3, 4, 5 |
  | Cursos | sesiones (solo con curso vigente) | 1, 2, 2, 3 |
  | Montaña | salida o caminata larga | 1, 1, 1, 2 |

- **Rotación:** el orden de áreas cambia según el trimestre (foco de METAS §4). Cada tramo toma 2 áreas disponibles distintas.
- **Flexibilidad:**
  - cambiar una condición por una de 3 alternativas, una vez por tramo;
  - botón **"Esta semana es de pausa o salud"**: las condiciones físicas pasan a ser pausas elegidas o noches de sueño registradas (reglas 2 y 8).
- **Honestidad sin sermón:** para cruzar se escribe **una línea** sobre qué hiciste y qué te llevas. Se quitó el aviso moralista.
- **Siempre visible:** la tarjeta 🎯 está bajo el tablero desde el inicio del tramo. El ⛺ es refugio seguro y la marcha ⚡ se sigue acumulando mientras completas el reto.
- **Citas:**
  - Locke y Latham (2002): metas específicas y desafiantes con retroalimentación; en habilidades nuevas conviene plantearlas como **metas de aprendizaje**. Por eso las condiciones piden prácticas y no resultados.
  - Csikszentmihalyi (1990): el ajuste creciente entre desafío y habilidad.
- **Claridad:**
  - "⚡ marcha" en vez de "energía", para no confundirla con la energía al despertar;
  - unidades en la barra superior;
  - línea de criterio con peso (⚖️ x/5) y "consumo en N pasos";
  - "¿qué es?" en cada indicador.
- **Presupuesto de cursos:** barra "gastado $X de $200.000" y costo por curso.
- **Exportar reflexiones:** incluye la bitácora y las notas de cruce.
- **Zona de pruebas:** aclara qué borra cada opción.

## 28. Etapa visual: tablero 3D low-poly (25-12-2026)
Juan pidió un nivel gráfico mayor, tomando como referencia un clip de un juego indie hecho con IA. Se eligió **3D low-poly ligero** que funcione en el celular:
- **Tecnología:** Three.js 0.170 (licencia MIT), copiado en `js/vendor/` para que funcione sin conexión. Se carga solo al entrar al Sendero. Si el equipo no soporta WebGL, o si Juan lo elige en Ajustes › Gráficos, se usa el tablero 2D.
- **Escena:**
  - hexágonos con relieve según el terreno (la roca alta, el río bajo y brillante);
  - árboles low-poly que se mecen con el viento;
  - rocas, montículos de nieve y grietas;
  - nubes que flotan sobre la niebla;
  - refugios (cabañas con techo verde si ya los alcanzaste), carpa o bandera en la meta, y fragmentos dorados que giran;
  - un montañista con mochila que camina con suavidad entre casillas y al que la cámara sigue.
- **Ambiente:**
  - luz según la hora real (día, atardecer, noche con estrellas);
  - cielo y montañas del horizonte según el bioma;
  - lluvia o nieve con tormenta (con relámpagos), viento con partículas y niebla con bruma espesa;
  - las casillas con riesgo de golpe laten en rojo.
- **Controles:** tocar una casilla traza la ruta (con números flotantes), arrastrar con un dedo gira la vista y pellizcar acerca o aleja.
- **Rendimiento:** densidad de píxeles limitada a 1,75 y animación detenida cuando la pestaña no se ve. Se liberan las geometrías y los materiales al redibujar.

## 29. Orden de la pieza, escalera de cerros con bitácora objetiva, animaciones y biblioteca (25-12-2026)

### 29.1 Campamento base: ordenar la pieza (pedido de Juan)
- **Situación:** la pieza está completamente ordenada una vez al año, con intentos cada 3 a 5 meses que llegan al 30 %. Hoy hay ropa en la cama, el suelo y los alrededores, y una pila en el escritorio. La última vez fue en diciembre de 2025.
- **Evidencia que guía el diseño:**
  - la procrastinación crece con lo aversiva que se siente la tarea (Steel, 2007), así que hay que achicar y acotar las tareas;
  - la activación conductual usa tareas graduadas y concretas (Martell, Dimidjian y Herman-Dunn, 2010);
  - los planes si-entonces (Gollwitzer y Sheeran, 2006) sirven para la mantención;
  - el desorden en el hogar se asocia con peor bienestar (Roster, Ferrari y Jurkat, 2016) y, en un estudio, con un patrón de cortisol menos saludable en mujeres que describían su casa como desordenada (Saxbe y Repetti, 2010). Son asociaciones, no causas.
  - Hipótesis de diseño: el compromiso "todo o nada" (ordenar todo de una vez) explica los intentos que quedan en el 30 %.
- **Fases** (no se pasa de fase por fecha, sino por estado):
  1. **Rescate:** la cama queda libre para dormir (prioridad: sueño), la ropa sucia va al canasto y la basura y los platos salen.
  2. **Zonas:** se recupera una zona por misión (cama, suelo, silla o ropa "a medio uso", escritorio, clóset). Cada zona tiene 3 estados: caos, transitable u ordenada.
  3. **Sistema** (bajar la fricción): canasto de ropa sucia a la vista, un lugar fijo para la ropa "a medio uso", una caja de entrada para el escritorio y una bolsa para donar la ropa que no se usa.
  4. **Mantención:**
     - reset de 5 minutos al acostarse, con un si-entonces sugerido: "Si me voy a acostar, entonces dejo la ropa de hoy en su lugar";
     - 20 minutos una vez por semana.
- **Misiones de 10 minutos con temporizador** en la app: termina al sonar, aunque no esté todo listo. Se puede seguir si dan ganas. La ficha 🧺 **Orden** da +2 ✦ (máximo 2 al día) y abre la misión.
- Se agrega el área **Orden** a los retos de campamento (misiones: 1, 2, 2, 3).
- **Si es crónico y se repite pese a todo,** conviene llevarlo a terapia: la desorganización crónica puede tener que ver con funciones ejecutivas. Es una sugerencia, no un diagnóstico.

### 29.2 Escalera de cerros de Santiago (transporte público, accesos legales)
Datos verificados el 25-12-2026. Horarios, tarifas y aperturas cambian: la app dice "confirma antes de ir".

| Nivel | Cerro y ruta | Datos | Acceso en transporte público | Fuente |
|---|---|---|---|---|
| 1 | Parque Mahuida · Loma Pelada | 3 km, hasta 1.005 m | Metro Fernando Castillo Velasco + micro D02 o colectivo · $1.000 | k1.cl / parquemahuida.cl |
| 1 | Parque Mahuida · La Antena | 3,4 km ida y vuelta, hasta 1.100 m | igual | igual |
| 1 | Aguas de Ramón · Los Peumos | 6,5 km, +270 m | Metro Plaza Egaña + D15 · $3.450 · último ingreso 14:00 | k1.cl / Asociación Parque Cordillera |
| 2 | Parque Mahuida · Quebrada Guayacán | 5 km, hasta 1.400 m | Metro Fernando Castillo Velasco + D02 | k1.cl |
| 2 | Cerro El Carbón (Parquemet) | 8 km ida y vuelta, +683 m, 1.365 m, 4 a 4,5 h | Parquemet | parquemet.cl |
| 3 | Aguas de Ramón · Salto de Apoquindo | 17,5 km ida y vuelta, +814 m, hasta 1.646 m · ingreso hasta las 10:00 | Metro Plaza Egaña + D15 | k1.cl |
| 3 | Alto del Naranjo | +836 m, 1.856 m | Metro Los Dominicos + C02 o 421 | Asociación Parque Cordillera / Wikiexplora |
| 3 | Parque Mahuida · Morro La Reina | 1.870 m, dificultad alta, 4 a 5 h ida y vuelta | Metro Fernando Castillo Velasco + D02 | k1.cl |
| 4 | Cerro La Cruz desde Parque Mahuida | +1.700 m, 2.552 m, unas 5 h de subida, tramo de rocas expuesto (gateo) | igual | Andeshandbook / parquemahuida.cl |
| 4 | Cerro Provincia | +1.738 m, 17,5 km, 8 a 9 h, 2.750 m (confirma si Puente Ñilhue está abierto) | Metro Los Dominicos + C02 | palnorteysur.cl / Wikiexplora |
| 5 | Sierra de Ramón integral | 34 km, 3 jornadas, +4.260 m, sendero poco marcado | Entrada por Puente Ñilhue y salida por Las Vizcachas | Andeshandbook |

- El Cerro Manquehue queda fuera: según Andeshandbook, el transporte público lo deja a 2,75 km del inicio y "no es una opción muy recomendable".

### 29.3 Bitácora de salida estandarizada (hechos medibles)
- Al registrar 🏔️ Cerro se abre un formulario. Elegir el cerro de la escalera rellena la distancia, el desnivel y la altitud, que se pueden editar.
- **Campos:**
  - fecha, ruta y si fuiste solo o acompañado;
  - hoja de ruta enviada (sí o no), duración total (h:min), distancia (km), desnivel positivo (m) y altitud máxima (m);
  - peso de la mochila (kg), agua llevada y sobrante (L) y comida;
  - clima (despejado, nubes, viento, lluvia o nieve) y temperatura aproximada;
  - **esfuerzo percibido al final, escala de Borg CR10 (0-10)**;
  - molestias (ninguna, leve o moderada, y dónde) y semáforo de la mano;
  - tramo más difícil (sendero claro, pedrero, gateo con manos o expuesto);
  - equipo llevado (checklist) y dos campos de texto: qué funcionó y qué cambiaría.
- **Cálculos objetivos:**
  - tiempo de Naismith = km / 5 + desnivel / 600 (en horas, sin descansos);
  - **factor personal** = duración real ÷ Naismith (más bajo es más rápido; incluye descansos, así que se compara contigo mismo);
  - máximos personales: desnivel en un día, km en un día, mochila, altitud y días seguidos.
- **Perfil objetivo frente a las metas** (son criterios propios, derivados de los datos de cada ruta; no son una norma externa):
  - **Subir de nivel en la escalera:** al menos 1 ruta del nivel actual con esfuerzo ≤ 6, sin molestias moderadas y con factor ≤ 1,6.
  - **Cerro La Cruz:** haber hecho el nivel 3, más un día de ≥ 800 m de desnivel con esfuerzo ≤ 6 y experiencia en pedrero o gateo.
  - **Sierra de Ramón integral:**
    - ≥ 1 día con ≥ 1.700 m de desnivel (La Cruz o Provincia) con esfuerzo ≤ 7;
    - ≥ 1 salida de 2 días con mochila de pernocte (≥ 10 kg);
    - el curso invernal, si es en invierno (METAS).
  - **Circuito O:**
    - ≥ 2 días seguidos caminando con mochila ≥ 10 kg (Las Torres recomienda unos 10 kg y no más del 20 % del peso corporal);
    - 1 día de ≥ 20 km o ≥ 800 m de desnivel (las etapas largas del O son de 15 a 24 km y de 700 a 850 m);
    - esfuerzo ≤ 6 y sin molestias moderadas.
- La app muestra "**Próximo paso recomendado:** X" y, para cada meta, "te falta: … (tu máximo: …)".

### 29.4 Animaciones
- **Vivac armado:** una carpa y una fogata (luz cálida y chispas) en tu casilla. De noche brilla.
- **Uso de equipo:** un ícono flotante sale del montañista al usar la cuerda en un río, el piolet en una grieta o nieve, y los bastones en el bosque.
- **Refugio y cumbre:** un estallido de partículas al llegar.

### 29.5 Atlas como biblioteca
- Cada bloque es un **estante** y cada semana, un **libro**, con su lomo y título:
  - los libros leídos se ven en color y con un brillo cálido;
  - el libro en curso lleva una cinta;
  - los pendientes, en tono apagado.
- Un **hilo dorado** une los libros leídos en orden: tu camino.
- En la cabecera, "Tu biblioteca: X de 46 libros". Tocar un libro abre la aldea.

### 29.6 Correcciones tras la revisión de Gemini (25-12-2026)
Esta sección reemplaza lo que contradiga a §29.1–29.5.

- **Pieza:**
  - Se quita Saxbe y Repetti (2010) como guía, porque el hallazgo fue solo en mujeres con familia.
  - Roster et al. (2016) queda solo como contexto.
  - Steel (2007) se usa también por la expectativa de éxito: se agregan victorias visibles y la regla anti-30 %.
  - Martell et al. (2010) es una extrapolación desde la depresión. Se agrega un micro análisis funcional: "¿en qué momento cae la ropa a la cama?".
  - El si-entonces se ancla al momento de sacarse la ropa, con un destino concreto (canasto o gancho), no a la hora de acostarse.
  - Se agrega la **Fase 0, preparar aterrizajes** (basurero, canasto abierto, gancho y caja abierta), antes de ordenar.
  - Se agrega la regla anti-30 %: no sacar de un mueble más de lo que se alcanza a guardar en 10 minutos, y recorrer siempre en el mismo orden (basura → loza → ropa sucia → ropa que sirve → resto).
  - "Orden" no entra a los retos obligatorios: es una ficha propia y opcional.
- **Escalera:**
  - El Cerro Provincia ahora va por San Carlos de Apoquindo (Wikiexplora: 21,8 km, +1.829 m, buses 421, C02 o C02c).
  - El Alto del Naranjo ahora va por Aguas de Ramón (D15).
  - Puente Ñilhue queda sin transporte público directo.
  - Se pasa a 7 niveles:
    1. Iniciación;
    2. Moderado;
    3. Exigente, unos 800 m;
    4. Largo, Morro La Reina con ≈ 1.040 m;
    5. Alta montaña cercana;
    6. Primera noche en altura, el Provincia con noche en el domo;
    7. Travesía.
  - Eje técnico separado: T1 a T4.
  - El Carbón queda como hecho (21-11-2026).
  - Cada cerro muestra agua mínima (estimación), época y chequeo antes de partir:
    - pronóstico;
    - hoja de ruta con hora de aviso;
    - hora límite para dar la vuelta;
    - agua;
    - frontal y abrigo;
    - parque abierto.
  - Las cifras sin fuente se marcan con ≈.
- **Criterios:**
  - El factor personal deja de ser filtro: solo sirve para planificar y usa el tiempo en movimiento.
  - Para subir de nivel se necesitan 2 salidas buenas del nivel en los últimos 6 meses: Borg ≤ 7, sin molestia moderada y sin recuperación limitante a las 24 h.
  - Para La Cruz:
    - nivel 4 superado;
    - experiencia T2 o más;
    - primera vez acompañado y sin nieve, que se decide ese día.
  - Para la Sierra:
    - un día ≥ 1.700 m;
    - 2 días con noche sobre 2.000 m y ≥ 1.000 m de desnivel;
    - mochila ≥ 13 kg;
    - GPS sin señal probado;
    - curso invernal si hay nieve.
  - Para el O:
    - 3 días seguidos con la mochila real (12 kg por defecto, editable con el peso de la balanza);
    - un día de ≥ 18 km **y** ≥ 700 m con esa mochila;
    - equipo probado con lluvia o viento.
  - Los umbrales de 12 a 13 kg son estimaciones propias, no normas.
- **Bitácora:**
  - Se divide en tres partes: preparar (antes de salir), núcleo en chips de 1 minuto (el esfuerzo es lo único obligatorio) y notas plegables.
  - La recuperación a las 24 h se pide al día siguiente.
  - Borg se anota idealmente 30 minutos después de terminar.
  - El semáforo de la mano sale.
  - Se agrega "caminata con mochila" como entreno de carga: cuenta para la mochila máxima, no para la escalera.
- **Animaciones:**
  - Se quita la fogata (prohibida en parques): queda una carpa con linterna adentro y una olla.
  - Con movimiento reducido no hay efectos.
  - En 2D, el ícono flota sobre la pantalla.
- **Biblioteca:**
  - Cuenta "semanas recorridas", no "libros".
  - Se agrega un volumen propio por cada ensayo.
  - Conexiones e hilos de "cambié de opinión" quedan para la etapa 3 (cuaderno).

**PUNTOS A REVISAR POR JUAN:**
- una entrada y salida legales para la Sierra de Ramón integral (Puente Ñilhue sin micro, posible paso por predios en Las Vizcachas);
- Parque Natural Quebrada de Macul como opción cerca de su casa (Gemini lo sugiere; no se verificó);
- la micro exacta al acceso La Pirámide para El Carbón.

## 30. Cartas-misión, Observatorio 3D y tema "Expediente andino" (26-12-2026)

### 30.1 Cartas-misión (lo que descubres en el Sendero)
- **Problema:** hoy cada ✨ es una frase que se ve una vez y queda en una lista pasiva (Mochila › Recuerdos). No conecta con nada.
- **Mecánica:**
  - Cada ✨ descubierto se convierte en una **carta** que va a tu mano (máximo 3). Lleva la frase de METAS y una **misión real chica** de su misma dimensión, por ejemplo: deporte → "una sesión de fuerza o caminata, aunque sea corta".
  - **Se cumple sola** cuando registras en la vida real una acción que calce, desde el día en que la descubriste. No hay que marcar nada aparte.
  - Una carta cumplida queda **lista para usar** en la expedición cuando tú quieras. Beneficios:
    - ⚡ +1 de marcha;
    - 🔭 despejar la niebla alrededor;
    - 💪 +3 fuerzas.
  - **Sin pérdida:** la carta no vence ni castiga (regla 1 de METAS). Si la mano está llena, el ✨ queda como frase y se avisa.
- **Por qué:**
  - conecta lo descubierto con una conducta concreta y pequeña (intenciones de implementación; Gollwitzer y Sheeran, 2006);
  - mantiene "lo real como combustible" (§25);
  - la elección de cuándo usarla da autonomía (teoría de la autodeterminación; Ryan y Deci, 2000).

### 30.2 Atlas como Observatorio 3D
- Un cielo nocturno sobre una silueta de cordillera. Cada bloque de los planes es una **constelación** y cada semana, una estrella.
  - Las semanas recorridas brillan.
  - La semana en curso late.
  - Las pendientes son puntos tenues.
- Una línea de luz une las estrellas recorridas en orden: el camino.
- Se gira con el dedo. Tocar una estrella abre su aldea. Debajo siguen los estantes, para leer los detalles.
- **Sin contadores** de "X de 46" (a Juan le generan estrés). Solo se nombra la constelación y su pregunta guía.
- Hay respaldo en 2D (SVG) si no hay WebGL o si Juan eligió gráficos 2D.

### 30.3 Tema visual "Expediente andino"
- **Referencia de nivel:** un expediente interactivo hecho por un amigo de Juan. Se toma su disciplina de diseño, no su temática.
- **Paleta:** negro azulado (#070a0f), panel #0e1620, acento verde lima señal (#b6ff3b), naranja de alerta (#ff7a1a), texto #e8eef2 y apagado #8aa0ad.
- **Tipografías** con un rol cada una (licencia OFL, incrustadas, funcionan sin conexión):
  - Antonio, angosta y en mayúsculas, para títulos de interfaz;
  - Share Tech Mono, con letras espaciadas, para etiquetas y cifras;
  - IBM Plex Sans Condensed para leer.
- **Marcos:** paneles con esquinas cortadas en diagonal, borde de 1 px del acento y botones principales con rayas horizontales.
- **Textura:** curvas de nivel de fondo, líneas de monitor suaves y un brillo radial.
- **Narrativa:** cabeceras tipo "BITÁCORA · TRAMO 03 · COTA 1.400 m" y una cinta inferior que corre con el clima del día.
- **Accesibilidad:**
  - contraste de al menos 4,5:1 para el texto;
  - la cinta y los efectos se detienen con "movimiento reducido";
  - los temas claro y oscuro siguen disponibles en Ajustes.

### 30.4 Correcciones tras la revisión de Gemini (26-12-2026)
- **Archivo de cartas:**
  - Todo ✨ queda como carta. Las que exceden 3 activas van al archivo (Mochila › Cartas y recuerdos), sin vencer.
  - Se pueden archivar y activar en un toque.
  - Las cartas listas no ocupan cupo.
- **Una acción cumple a lo más una carta.**
- **Gollwitzer y Sheeran (2006) se retira** de §30.1: la misión es una intención de meta, no un plan si-entonces.
- **Observatorio:**
  - Las constelaciones sin empezar se ven como estrellas de fondo, sin trazo: no se leen como deuda.
  - Las líneas unen lo recorrido en el orden en que Juan lo recorrió, no en el orden del plan.
  - La semana en curso brilla lento, no late.
  - El cielo solo se anima unos segundos después de tocarlo; en reposo no dibuja.
  - Altura: 46 % de la pantalla.
- **Tema:**
  - Botones principales sin rayas detrás del texto, con texto oscuro sobre lima.
  - Nuevo interruptor "Reducir efectos" en Ajustes: sin cinta, sin líneas de monitor y sin animaciones.
  - La cinta ocupa su propio espacio y no tapa contenido. Se oculta cuando hay una hoja abierta.
- **Ayuda:** "Cómo jugar" explica qué es un ✨ y dónde queda.
- **No aceptado:**
  - Cambiar la misión a micro-propuestas distintas de las rutinas: Juan eligió la carta-misión con ese ejemplo, y la recompensa es pequeña y del juego.
  - Cambiar la tipografía de lectura a una no condensada: los textos de la app son cortos, y el subconjunto latino cubre áéíóúñ¿¡.
  - Quitar la cinta: es parte del nivel de diseño pedido; queda apagable.
- **PUNTO A REVISAR POR JUAN:** una variante clara "topográfica diurna" del Expediente, para leer a pleno sol.

## 31. Simplificación (26-12-2026, tras la revisión de Claude del PC)
**Problema:**
- Hay demasiados conceptos: ✦, ⚡, fuerzas, agua, comida, peso, oficio, cartas, retos e insignias.
- El registro tiene 14 fichas y la Mochila, 14 secciones.
- Hay dos progresos paralelos: la altitud por cerrar semanas y los tramos del Sendero.
- Un tramo cuesta 8 a 14 ⚡ y se ganan unos 45 a la semana, así que el agua, el clima y el vivac casi no importan.

### 31.1 Un solo recurso: ⚡
- ✦ y ⚡ ya valían lo mismo (1 ✦ = 1 ⚡). Se deja de mostrar ✦: las fichas dicen "+2 ⚡".

### 31.2 "Hoy" mínimo
- **Paso 1:** energía y sueño, igual que ahora.
- **Paso 2:** "Tus fichas", hasta 5.
  - Son las que elegiste en el menú de la semana.
  - Si no elegiste, son las 5 que más usaste en los últimos 14 días. Al principio: fuerza, lectura, Duolingo, caminata y pausa.
  - El resto queda detrás de "Más fichas".
- La noche y "Para mañana" quedan plegados bajo "Más".

### 31.3 Un solo progreso: la montaña del Sendero
- La altitud la da el Sendero: 600 m + 150 m por tramo completado + lo avanzado dentro del tramo.
- Los hitos reales (San Cristóbal 880 m, El Carbón 1.370 m, La Cruz 2.552 m) y el bioma salen de esa misma altitud.
- **Cerrar la semana** ya no sube metros. Da ⚡ extra para el Sendero (1 ⚡ cada 10 m que antes sumaba; una semana típica, unos 5 ⚡) y el mirador.
  - Así cerrar la semana y caminar mueven la misma montaña.

### 31.4 Tramos más largos
- El tablero pasa de 8 a 12 filas, con 3 refugios.
- Un tramo cuesta del orden de 18 a 30 ⚡, unos 3 a 4 días de vida real.
- El agua, la comida, el clima y el vivac pasan a importar.
- El tramo en curso se regenera una vez al cambiar el tamaño. Se avisa; no se pierde nada más.

### 31.5 Mochila ordenada
- Las 14 secciones se agrupan en 4 estantes:
  - **Montaña:** cerros, equipo, bitácora y oficio, cartas y recuerdos.
  - **Crecer:** explorar, cursos, LinkedIn, escaleras, si-entonces.
  - **Mi historia:** logros, reparar.
  - **Sistema:** respaldo, ajustes, por qué funciona.

### 31.6 Hora de acostarse (opcional)
- En el paso del sueño se agrega "Me acosté: antes de 23 · 23–24 · después de 24", porque la meta de METAS es la regularidad.
- Es un dato para mirar en Progreso, no un puntaje.

### 31.7 Correcciones tras la revisión de Gemini (26-12-2026)
- **50 m por tramo,** no 150. Con unos 2 tramos por semana, son unos 100 m semanales: La Cruz (2.552 m) queda hacia el otoño y el Aconcagua sigue siendo el horizonte largo.
  - La altitud que Juan ya llevaba por cerrar semanas se conserva (metros heredados).
- **Cerrar la semana da ⚡ fijos:** +6 por revisar las áreas, +2 por el logro y +2 por las preguntas de energía.
  - Una semana de pausas vale lo mismo que una de avances. No tienta inflar y descansar cuenta igual.
  - El cierre sigue con sus 9 dimensiones, el logro, la energía y el texto quincenal.
- **Fichas por defecto:** fuerza, lectura, conversación, ejercicio social y pausa.
  - Siempre hay 1 espacio reservado para el foco del trimestre (en el T1: postular o conversar).
- **Costo de un tramo:** entre 16 y 26 ⚡ (validación de generación).
- Al regenerar el tramo por el cambio de tamaño, se devuelven 10 ⚡.
- **Hora de acostarse:** 4 franjas neutras, sin juicio.
- **No aceptado:**
  - Eliminar agua, comida, fuerzas, oficio, retos e insignias: Juan pidió explícitamente el criterio de montaña y la exigencia creciente. El modo "simple" de Ajustes ya los apaga.
  - Quitar Duolingo: Juan decidió medir el inglés con Duolingo el 25-12-2026.

## 32. Etapa visual (26-12-2026): un tramo de muestra, bioma precordillera
- **Referencias** (`referencias/`, no se publica):
  - Alfinia: terreno continuo, cámara baja, bruma, colores apagados.
  - Atardecer en la cordillera: nieve encendida y cerros de abajo oscuros.
  - Valle con sendero: paleta de día.
  - Quillay, litre y espino: siluetas de los árboles.
  - Domo geodésico: será el refugio, por decisión de Juan.
- **Reglas:**
  - No cambian reglas, costos ni datos guardados.
  - Se trabaja en una rama aparte.
  - La escena anterior queda como "Clásica" en Ajustes.
  - Cada fase se revisa con capturas a 390×844 en cuatro condiciones (día, atardecer, noche y tormenta) y espera el OK de Juan.

### 32.1 Fase 1: cámara y luz (rama `visual-fase1`)
- **Cámara baja:**
  - 64° desde la vertical, mirando a un punto 3,4 m sobre el suelo, con campo de visión de 54°.
  - El montañista queda en el tercio inferior y se ven la cordillera, el cielo y las estrellas.
- **Casillas lejanas:** al tocar una casilla lejana, la cámara se desliza hasta ella para afinar el toque. Al caminar, vuelve a seguir al montañista.
- **Cordillera en tres capas** con bruma creciente:
  - lomas cercanas sin nieve;
  - cordón medio con algo de nieve;
  - cordillera alta, aserrada y nevada en su mitad superior.
  - Tienen sombreado propio por cara, sin mapeo de tonos, para que la nieve brille y la roca no se lave.
- **Paleta limitada por momento:**
  - día: sol por detrás y de lado, sombras largas hacia adelante;
  - atardecer: sol bajo, nieve rosada y cielo naranja;
  - noche: luna, 900 estrellas y exposición más alta para que el tablero se lea;
  - tormenta: gris y bruma cercana.
- **Bruma en dos niveles:** niebla de escena desde unos 26 m más la bruma propia de cada capa.
- **Reto sobre el cielo:** la tarjeta del reto ahora va sobre el cielo del tablero, así los botones flotantes no la tapan al entrar.
- **Calidad automática:** si se miden menos de 27 cuadros por segundo de forma sostenida, baja la resolución y luego apaga las sombras. El contador de cuadros es opcional en Ajustes.
- **Pendiente para la Fase 2:**
  - la niebla aún se ve como bolas blancas;
  - el valle es una planicie verde;
  - aparece una franja clara de bruma entre las lomas y el cordón medio, que se resuelve con el terreno continuo.

### 32.2 Fase 2: terreno, agua y bruma (rama `visual-fase2`)
- **Terreno continuo:** una malla única con sombreado suave, como Alfinia, en vez de prismas hexagonales.
  - La altura y el color mezclan de forma suave las casillas cercanas: sendero de tierra, pasto con bosque, cresta, nieve, roca y lecho de río.
  - Fuera del tablero suben laderas de pasto seco que pasan a roca, así el sendero queda en un valle.
- **Lo que no has descubierto se dibuja como terreno "desconocido",** pálido y bajo la bruma: el terreno nunca revela ríos ni rocas antes de tiempo. La malla se recalcula al descubrir casillas.
- **Las casillas siguen existiendo,** invisibles, para recibir los toques. Los hexágonos aparecen como línea tenue solo mientras planificas una ruta.
- **Agua:** un plano ondulado y animado que asoma donde baja el terreno. Su color refleja el cielo según el momento: azul de día, oscuro al atardecer y casi negro de noche. Las marcas de ruta flotan sobre el agua.
- **Bruma:** tres velos bajos, anchos y semitransparentes por casilla desconocida. Se mueven lento y su color sigue al del horizonte. Se acabaron las "bolas blancas".
- **Rendimiento:** la resolución del terreno depende de la calidad automática (0,5 / 0,42 / 0,34 m).
- **Pendiente para la Fase 3:**
  - refugios como domo geodésico;
  - quillay, litre y espino en vez de pinos;
  - densidad de flora.

### 32.3 Fase 3: flora nativa, domo y bruma con volumen (rama `visual-fase3`)
- **Árboles propios con la silueta de las fotos.** Los del kit tienen entre 3.000 y 9.600 triángulos, demasiado para un celular; los propios tienen unos 100 a 200. Hay 3 variantes de cada especie:
  - quillay: tronco grueso, ramas abiertas y copa alta, irregular y verde grisácea;
  - litre: copa redonda, densa y oscura;
  - espino: varios troncos finos y copa plana como paraguas, color oliva. Una variante está florecida en amarillo.
  - Las hojas usan texturas del kit CC0 de Quaternius (Stylized Nature MegaKit): planos cruzados con recorte alfa.
- **Del kit, lo liviano:** arbustos, pasto, rocas, piedras, helecho y planta.
  - `tools/hornear-flora.mjs` los convierte a un formato compacto propio (`assets/flora/flora.bin`, 254 KB).
  - Las texturas se redujeron a 256–512 px.
  - En total pesa unos 0,8 MB y se guarda en caché para funcionar sin conexión. La licencia CC0 está en `assets/flora/`.
- **Dibujo con InstancedMesh:** hasta 160 árboles por variante y cientos de matas y pastos.
  - El bosque nativo ocupa las casillas de bosque.
  - Hay matas y piedras junto al sendero, y rocas en las crestas.
  - Las laderas tienen matorral y árboles sueltos.
  - Usa azar fijo, así la flora no salta entre redibujos. Nada aparece bajo la bruma.
- **Refugio:** domo geodésico como el de la foto. Paneles grises con triángulos amarillos y naranjos, base de madera y piedras, puerta y bandera (verde si ya llegaste).
- **Bruma rehecha** tras el comentario de Juan ("se ve falsa, como piso blanco plano"):
  - cada casilla desconocida tiene un velo bajo tenue y dos lomos de nubecillas con cima clara y base gris (volumen);
  - alturas y tamaños varían por casilla, con opacidad baja y acumulativa;
  - el color es el del aire según la hora, no blanco puro;
  - el terreno desconocido ondula bajo la bruma.

## 33. Ajustes tras probarlo en el celular (26-12-2026)
- **Rendimiento:** Juan midió entre 60 y 90 cuadros por segundo. Sobra margen.
- **Fichas "preseleccionadas":** el borde naranjo punteado de las fichas del menú semanal parecía una selección. Al tocarlas para "desmarcarlas", Juan las registraba y quedaban bloqueadas.
  - Se quitó ese borde.
  - Una ficha ya registrada se quita tocándola de nuevo ("toca para quitar"), con opción de deshacer.
- **Estado del Sendero:** fuerzas, agua, comida, tramo y clima pasan de una tarjeta grande a una sola línea corta. El detalle, incluido el texto del clima, se abre al tocarla.
- **Cámara:**
  - Siempre sigue al montañista desde atrás.
  - Al acercar, baja y queda detrás del hombro, y también lo sigue de lado.
  - Se quitó el deslizamiento automático hacia casillas lejanas: ponía la cámara delante del montañista.
  - El giro horizontal llega hasta ±0,9.
- **Pantalla completa (⛶):** el mapa ocupa toda la pantalla.
  - Arrastrar en vertical mira más adelante o atrás en el sendero.
  - ⟳ intenta girar a horizontal. Si el celular no lo permite, se avisa que active la rotación automática.
  - En horizontal, los botones van al costado y el campo de visión se ajusta.
- **Nueva ficha 🤝 Encuentro** (social, +1 ⚡, hasta 2 al día): para visitas, juntas o conversar con alguien sin que sea un ejercicio de la escalera. También cumple cartas sociales.

## 34. "Hoy toca", cursos propios y etapa 3: estudio (26-12-2026)

### 34.1 "Hoy toca" (semana tipo)
- **Por qué:** Juan siente que registra "un menjunje de cosas" sin orden.
- **Criterio:** su regla 3 descarta horarios minuto a minuto. Se usan **anclas por día**, que son planes si-entonces atados a un contexto: "si es martes a las 18:00, BodBot" (Gollwitzer y Sheeran, 2006). Los hábitos se forman repitiendo en el mismo contexto (Lally et al., 2010).
- **Semana tipo aprobada por Juan** (Duolingo, todos los días después de almorzar):

  | Día | Ancla | Extra |
  |---|---|---|
  | Lunes | Postulación o LinkedIn | Lectura |
  | Martes | Fuerza 18–20 | Duolingo |
  | Miércoles | Curso | Encuentro |
  | Jueves | Fuerza 18–20 | Lectura |
  | Viernes | Descanso si hay cerro; 10 min de orden | Circuito O |
  | Sábado | Cerro o caminata con mochila | — |
  | Domingo | Cerrar la semana y elegir el menú | Pausa |

- **Dónde se ve:**
  - "Hoy" muestra primero un bloque **Hoy toca** con esas fichas;
  - "Esta semana" lo resume.
- **Sin castigo:** no hay deuda, contador ni aviso si no se hace.
- **Editable:** en Mochila › Semana tipo.

### 34.2 Cursos propios
- En Mochila › Cursos se puede **agregar un curso propio**: nombre, entidad, fecha de inicio, fecha de término y número de módulos.
- Se pueden **editar las fechas** de cualquier curso y quitarlo.
- La ficha 🎓 aparece en "Hoy" cuando el curso está vigente.

### 34.3 Etapa 3: cuaderno, repaso espaciado, cambios de opinión y conexiones
Se basa en §6.2–§6.6 y en METAS §5: entender la idea, no recitar; repaso mínimo de ideas, no de frases.
- **Cuaderno, una página por semana del plan** (en la aldea, máximo 3 minutos):
  - tres campos: idea central, dónde la veo (en la obra o en Chile) y en qué no estoy de acuerdo;
  - después, 2 o 3 **preguntas de repaso** sugeridas y editables;
  - +3 ⚡, una por aldea.
- **Repaso espaciado de ideas** (§6.6):
  - escalones: 1 → 3 → 7 → 30 días → **asentada**;
  - "Salió completa" sube un escalón;
  - "Costó" vuelve a la mitad del último intervalo, con mínimo 1 día;
  - "Se me escapó" vuelve a 1 día;
  - cada intento da +1 ⚡, hasta 5 al día.
  - Hoy muestra **2 preguntas** más "una más", hasta 5.
  - Si hay más de 6 pendientes, las sobrantes se reparten de a 2 por día, en silencio.
  - **Nunca se muestra el tamaño de la cola.**
  - Flujo: pregunta → responder en voz alta sin mirar → "Ver mi cuaderno" → marcar cómo salió.
- **Cambié de opinión** (contra el sesgo de confirmación):
  - "antes pensaba / ahora pienso / por qué";
  - +2 ⚡, uno por semana;
  - lleva un sello en el cuaderno.
- **Conexiones (hilos):**
  - se abren con **3 páginas** escritas, para no pedir conexiones sin material (consejo de la revisión del PC);
  - unen dos semanas con una frase de hasta 140 caracteres;
  - se dibujan como líneas en el Observatorio: así "el camino" muestra las ideas conectadas;
  - un hilo se puede volver pregunta de repaso con 1 toque.
- **Atlas › 📓 Cuaderno:** historial de estudio en un solo lugar:
  - páginas;
  - preguntas (sin mostrar cuántas tocan);
  - cambios de opinión;
  - conexiones;
  - cursos con módulos hechos;
  - nivel de Duolingo.

  Tiene un botón para **exportar el torpedo** de cada plan en texto, como base para los ensayos (S24 y S22).

### 34.4 Correcciones tras la revisión de Gemini (26-12-2026)
- **"Para hoy"** reemplaza a "Hoy toca", que tenía tono de deber.
  - Con energía de 1 o 2 al despertar, solo muestra lo mínimo.
  - Un miércoles sin curso vigente sugiere lectura.
  - Gollwitzer y Sheeran y Lally et al. solo respaldan las anclas con señal fija (BodBot martes y jueves a las 18:00; Duolingo después de almorzar). El resto agrupa temas para bajar la fatiga de decisión.
- **Repaso:**
  - Se corrigió un error: tras un "Costó", la respuesta completa siguiente repite el intervalo del escalón antes de subir. Antes una pregunta podía asentarse con solo 3 días.
  - Repaso final a los 90 días.
  - Prioridad a los escalones bajos.
  - El reparto respeta un cupo de 2 preguntas por día.
  - Se pueden jubilar preguntas.
  - Aviso neutro con 20 o más preguntas activas.
  - Las preguntas de conexión muestran la frase y ambas páginas.
- **Economía:**
  - el repaso da +1 ⚡ por sesión diaria, no por pregunta ("una más" no da ⚡);
  - la página del cuaderno da +1 ⚡ (la visita ya da +2);
  - "Cambié de opinión" y las conexiones no dan ⚡: su recompensa es el sello y la línea en el Observatorio.
- **Conexiones:**
  - se pueden crear desde el primer día entre semanas recorridas, también las previas;
  - las 3 páginas solo activan una sugerencia;
  - hasta 280 caracteres;
  - en el Observatorio son líneas punteadas, distintas del trazo cronológico.
- **Cuaderno:**
  - campos opcionales "cita, escena o fuente" y "mejor crítico" (lectura en espejo);
  - 2 preguntas sugeridas, no 3;
  - tiempo realista: unos 5 minutos a la semana.
- **Hacia los ensayos:**
  - ficha del ensayo por plan (caso chileno, tres autores y tesis tentativa);
  - cierre de bloque opcional (3 a 5 líneas);
  - torpedo del ensayo 1 con el plan 1 y del ensayo 2 cruzando ambos planes.
- **No aceptado:** sacar Duolingo del Cuaderno. Juan pidió ver en un solo lugar todo lo que estudia, inglés incluido.
- **Pendiente:** conectar una semana con el caso chileno o con un curso.

## 35. Fase 4 visual (vida) y etapa 4: Circuito O completo (26-12-2026)

### 35.1 Fase 4: vida en la escena Cordillera
- **Montañista articulado:** piernas y brazos que oscilan al caminar y respiración suave en reposo.
- **Humo** que sube del domo por una chimenea de estufa.
- **Cóndor** planeando en círculos amplios sobre el valle. Solo de día y al atardecer.
- **Toma al llegar a la meta:** al llegar al ⛺ o a la 🗻, la cámara gira lento alrededor de la meta por unos 3 segundos antes del resumen del tramo. Se salta tocando la pantalla.
- **Sonido ambiente:** viento y río sintetizados en el celular (sin archivos de audio), más fuerte cerca de un río que ya descubriste.
  - Apagado por defecto; se activa en Ajustes.
  - Se pausa si la app no está visible.
- Todo se apaga con "Reducir efectos" o con el movimiento reducido del celular.

### 35.2 Etapa 4: página Mochila › Circuito O
Desarrolla §9.4 (ruta B: fines de febrero de 2028; ensayo general en el sur en marzo de 2027). Los datos son de la temporada 2026-27 y se marcan "verificar": cambian cada temporada.
- **Hitos con fecha** (sin alertas):
  - marzo de 2027: ensayo general en el sur;
  - desde mediados de 2027: atento a la apertura de reservas de la temporada 2027-28, y reservar apenas abra (las de 2026-27 ya estaban abiertas en noviembre de 2026);
  - enero de 2028: pasajes;
  - fines de febrero de 2028: el O.
  - Aviso: la temporada 2026-27 del O va del 1 de noviembre al 31 de marzo, pero Dickson, Los Perros, Serón y Cuernos cierran antes, del 27 al 30 de marzo.
- **Presupuesto estimado, editable** (CLP, temporada 2026-27):

  | Ítem | Monto estimado | Fuente |
  |---|---|---|
  | Vuelo Santiago–Punta Arenas, ida y vuelta | $120.000–160.000 | Ida desde $58.990–80.990 según la fecha en Google Flights, noviembre de 2026 |
  | Bus Punta Arenas–Puerto Natales, ida y vuelta | $20.000–30.000 | Bus-Sur y Fernández, $9.800–15.000 por tramo |
  | Bus Natales–Torres del Paine, ida y vuelta | $35.000 | Bus-Sur, temporada 2026-27 |
  | Minibús Laguna Amarga–Centro de Bienvenida | $5.000 por tramo | |
  | Entrada al parque | $14.200 | METAS, residentes; pasesparques.cl muestra $48.500 adultos 2+ días; verificar |
  | Camping Vértice (Dickson, Los Perros, Grey, Paine Grande) | $9.000 por noche, chilenos | Paine Grande ≈ US$13 |
  | Camping Las Torres (Serón, Francés o Cuernos, Central) | US$50 por noche en temporada alta | No se encontró tarifa en CLP para chilenos; verificar |
  | Comida 8 días y gas | Estimación propia, editable | El gas se compra en Puerto Natales: no se puede llevar en avión |

- **Ahorro:**
  - meta editable, que parte del total del presupuesto;
  - ahorrado = suma de los registros 💰 Ahorro O;
  - barra de avance (es plata real, no una deuda de juego).
- **Equipo:** checklist editable con "lo tengo" y costo estimado:
  - carpa resistente al viento;
  - saco de dormir con confort cercano a 0 °C;
  - colchoneta aislante;
  - cocinilla;
  - mochila de 50 a 60 L;
  - chaqueta y pantalón impermeables;
  - capa térmica y polar;
  - gorro y guantes;
  - bastones;
  - frontal;
  - botiquín;
  - bolsas estancas;
  - protector solar y lentes.
- **Reservas:** lista con estado (pendiente / reservado):
  - Serón (Las Torres), Dickson (Vértice), Los Perros (Vértice), Grey (Vértice), Paine Grande (Vértice), Francés o Cuernos (Las Torres), Central (Las Torres);
  - pase del parque en pasesparques.cl;
  - registro del O (en 2026-27: app BPSP);
  - buses.
  - **Se resuelve el PUNTO A REVISAR de §9.4:** el boletín oficial del parque 2026-27 indica que los campamentos CONAF Torres, Paso e Italiano están cerrados de forma permanente. Los Perros → Grey se hace en un día (15 a 18 km, por el Paso John Gardner, de unos 1.180 a 1.200 m).
- **Ensayo general de marzo de 2027 (recomendado): Travesía Las Horquetas, Parque Nacional Cerro Castillo (Aysén):**
  - unos 42 a 57 km en 3 a 5 días, con unos +2.000 m;
  - campamentos Río Turbio, El Bosque, Porteadores y Neozelandés;
  - temporada de noviembre a abril; ticket de 3 o más días, $37.750 (verificar);
  - acceso: vuelo a Balmaceda y Carretera Austral hasta Las Horquetas.
  - Alternativa: Dientes de Navarino. Es más remoto, con sendero poco marcado, y cierra el 1 de abril; no se recomienda como primer ensayo.
  - **PUNTO A REVISAR POR JUAN:** confirmar el destino.
- **Preparación objetiva:** enlace a "¿Estoy listo? Circuito O" (Cerros y preparación, §29.6).

### 35.3 Correcciones tras la revisión de Gemini (26-12-2026)
- **Ensayo general:** Cerro Castillo (4 a 5 días, más de +2.000 m) era desproporcionado para marzo de 2027. Hoy la salida más exigente de Juan es El Carbón (+683 m). Se reemplaza por:
  - **Altos de Lircay** (verificado en CONAF y pasesparques.cl): campamento base en el camping Antahuara, 3 días y 2 noches con mochila completa; El Enladrillado (11 km, unas 9 h) y Laguna del Alto (14 km, unas 8 h) en el día, con hora límite de ingreso; bus a Talca y micro rural.
  - Alternativa: Huerquehue (camping CONAF sin reserva y bus desde Pucón).
  - Cerro Castillo queda como proyecto posterior.
- **Reservas y vuelos:** revisar las reservas desde marzo de 2027, cada semana. Comprar los vuelos apenas estén confirmados los campamentos, no en enero de 2028.
- **Presupuesto:**
  - nuevas líneas: equipaje en bodega, traslados, comidas en tránsito y seguro (por cotizar);
  - imprevistos del 15 %;
  - el equipo faltante se suma aparte;
  - la entrada se aclara: $14.200 es residente, a verificar; $48.500 es la tarifa adulto general;
  - BPSP y la Guardería Coirón quedan explicados;
  - se agrega verificar la hora límite de salida desde Los Perros.
  - Total base: unos $696.200 más el equipo que falte.
- **Equipo:** se agrupa en categorías (refugio y sueño, ropa y calzado, cocina y agua, seguridad y documentos) con especificaciones:
  - carpa con varillas de aluminio;
  - saco de 0 a −5 °C de confort;
  - colchoneta con R ≥ 3;
  - polainas;
  - bolsa estanca interior;
  - manta térmica;
  - batería externa;
  - copias impresas;
  - kit de reparación.
- **Hitos:** sin "vencido" ni ✅ automáticos, son una guía y no plazos. El estado del Circuito O entra en el respaldo JSON como parte del estado.
- **Fase 4:**
  - la toma de la meta dura unos 2,2 s, con un arco suave y solo en la meta final;
  - el sonido se crea al activarlo, se pausa al salir del Sendero o de la app, y tiene un botón 🔇 en el mapa;
  - el cóndor y el humo se apagan con calidad baja, con "Reducir efectos" y en la escena Clásica;
  - la chimenea es de estufa cerrada del refugio, no una fogata.
- **No aceptado (tiene fuente):** sacar Cuernos de la lista de cierre temprano y quitar el precio del minibús. Ambos están respaldados por guías de 2026-27.
- **PUNTOS A REVISAR POR JUAN:**
  - destino del ensayo general;
  - si se puede pernoctar fuera del camping en Altos de Lircay;
  - la fecha de apertura de las reservas 2027-28.
