-- =====================================================================
-- Contenido inicial: áreas, plantillas de correo y artículos migrados
-- =====================================================================

insert into public.areas (nombre, slug, orden) values
  ('Administración', 'administracion', 1),
  ('Atención a clientes', 'atencion-a-clientes', 2),
  ('Calidad y mejora continua', 'calidad-y-mejora-continua', 3),
  ('Cadena de suministro y logística', 'cadena-de-suministro-y-logistica', 4),
  ('Contabilidad y finanzas', 'contabilidad-y-finanzas', 5),
  ('Diseño y comunicación visual', 'diseno-y-comunicacion-visual', 6),
  ('Ingeniería y mantenimiento', 'ingenieria-y-mantenimiento', 7),
  ('Legal y cumplimiento', 'legal-y-cumplimiento', 8),
  ('Mercadotecnia y comunicación', 'mercadotecnia-y-comunicacion', 9),
  ('Operaciones', 'operaciones', 10),
  ('Planeación y proyectos', 'planeacion-y-proyectos', 11),
  ('Recursos humanos', 'recursos-humanos', 12),
  ('Tecnologías de la información', 'tecnologias-de-la-informacion', 13),
  ('Ventas', 'ventas', 14);

insert into public.plantillas_correo (nombre, asunto, cuerpo, etapa, creada_por) values
  ('Postulación en revisión', 'Su postulación a {{vacante}} está en revisión',
   E'Hola {{nombre}}:\n\nGracias por su interés en la vacante {{vacante}}. Su perfil ya está en revisión por nuestro equipo de reclutamiento.\n\nLe escribiremos en cuanto tengamos novedades. Puede consultar el estado de su postulación en cualquier momento desde su cuenta.\n\nSaludos cordiales,\n{{reclutador}}\nMaslow Consulting Group',
   'en_revision', null),
  ('Invitación a entrevista', 'Entrevista para {{vacante}}',
   E'Hola {{nombre}}:\n\nNos da gusto informarle que su perfil avanzó a la etapa de entrevista para la vacante {{vacante}}.\n\nPor favor confírmenos su disponibilidad respondiendo a este correo o por WhatsApp al {{whatsapp}}.\n\nSaludos cordiales,\n{{reclutador}}\nMaslow Consulting Group',
   'entrevista', null),
  ('Finalista', 'Avanzó a la etapa final: {{vacante}}',
   E'Hola {{nombre}}:\n\n¡Felicidades! Usted es finalista en el proceso de {{vacante}}. En breve le compartiremos los siguientes pasos.\n\nSaludos cordiales,\n{{reclutador}}\nMaslow Consulting Group',
   'finalista', null),
  ('Seleccionado(a)', '¡Bienvenida(o)! Resultado del proceso {{vacante}}',
   E'Hola {{nombre}}:\n\nNos complace informarle que fue seleccionada(o) para la vacante {{vacante}}. Nos pondremos en contacto para la documentación e incorporación.\n\nSaludos cordiales,\n{{reclutador}}\nMaslow Consulting Group',
   'contratado', null),
  ('Proceso concluido (no seleccionado)', 'Resultado de su postulación a {{vacante}}',
   E'Hola {{nombre}}:\n\nAgradecemos sinceramente su interés y el tiempo dedicado al proceso de {{vacante}}. En esta ocasión el proceso concluyó con otro perfil.\n\nSu información seguirá en nuestra bolsa de talento y le invitamos a postularse a nuevas vacantes en maslowcg.com/vacantes.\n\nSaludos cordiales,\n{{reclutador}}\nMaslow Consulting Group',
   'descartado', null),
  ('Solicitud de información', 'Información pendiente para {{vacante}}',
   E'Hola {{nombre}}:\n\nPara continuar con su proceso en la vacante {{vacante}} necesitamos que actualice la siguiente información en su perfil:\n\n- \n\nGracias,\n{{reclutador}}\nMaslow Consulting Group',
   null, null);

insert into public.articulos (slug, titulo, resumen, contenido, autor, autor_cargo, categoria, publicado, publicado_at)
values ('diseno-de-procesos', 'Diseño de procesos 101: hágalos para seres humanos', 'Los procesos funcionan cuando consideran el bienestar de quien los ejecuta. Claves para diseñar procesos que la gente sí quiera seguir.', $md$> “Todos los hombres consideran la felicidad como su objetivo: no hay ninguna excepción. Por diferentes que sean los medios que empleen, todos tienden al mismo fin.” Blaise Pascal

Los seres humanos somos optimizadores de nuestro bienestar, o sea, de maximizar el placer, confort, alegría, satisfacción, cariño, y de minimizar el dolor, malestar o esfuerzo. Es el balance neto de estos dos extremos de sensaciones el que nos lleva a encontrarnos en un estado de bienestar o desdicha.

Por no considerar esta parte de la naturaleza humana es que procesos o sistemas que pueden ser bien intencionados en su origen—como el comunista— no funcionarán en este Planeta. Que no te pase a ti cuando diseñes procesos de trabajo.

Antes de entrar en el tema de cómo esto afecta el diseño de procesos, quiero hacer notar la importancia de la palabra “nuestro” en la afirmación de que “somos optimizadores de nuestro bienestar”. Este vocablo puede para algunos indicar “a mí y solo a mí”. Para otros, incluye su familia; para otros su familia, amigos y sociedad y, para a otros, el mundo entero. Mi primera recomendación es asociarse y contratar gente que tenga un concepto más amplio de este “nosotros”; es decir, gente que busca mejorar las cosas no solo para sí misma.

Ya entrando en tema, lo segundo que debemos aclarar es que lo que cada uno considera “satisfacción” también varía de persona en persona. Hay quienes la ven y buscan mayormente en lo que el mundo les puede dar (placer, dinero, reconocimiento público, etc.). A este tipo de búsqueda de satisfacción se le llama extrínseca, pues viene de afuera de uno. Todos ansiamos conseguir un mínimo de satisfacción extrínseca, como lo denota la base de la famosa pirámide de Maslow. Hay, por otro lado, quienes encuentran más satisfacción aún en aprender o en superarse a sí mismos. Este es el tipo de satisfacción intrínseca, pues se da de mí hacia mí. Finalmente, hay quienes también hallan mucha satisfacción en lograr que otros tengan más bienestar. A esto le llamamos satisfacción trascendental, ya que va de mí hacia afuera. Usualmente, la gente con la que trabajamos tiene un balance entre estos tres tipos de “satisfacciones”. En el largo plazo, los mejores trabajadores tienden más a buscar las satisfacciones intrínsecas y trascendentales que el promedio.

## ¿Qué relación tiene esto con el diseño de procesos?

Bueno… que así como un río encuentra su cauce por el lugar de menor resistencia y uso de energía, todo ser humano, a la larga, seguirá el proceso que mayor bienestar le dé, así no sea el oficial. Por ende, debemos diseñar y evaluar los procesos de trabajo que proponemos tal que sean los que más bienestar neto den a los que los operan o viven. Tomando unas notas de la teoría del Conductismo, ningún comportamiento persistirá a largo plazo a menos que sea perpetuado por un reforzador positivo o un reforzador negativo. Yo planteo que evalúes el balance neto de estos reforzadores que raramente son uno solo o trabajan aislados.

Todo proceso de trabajo implica algún esfuerzo, demérito o inversión de nuestra parte. Este demérito debe ser balanceado y superado por los beneficios que le da a esa persona seguir el proceso establecido, tanto en corto plazo como a largo plazo. Más aún, el proceso que se pide seguir debe ser el de mayor balance positivo entre los deméritos y beneficios; o sea, el de mayor bienestar en el largo plazo. Si no es así, tarde o temprano se mutará hacia el proceso con el mayor bienestar desde el punto de vista de la persona que lo opera y esto puede no ser bueno para la empresa.

Para hacer este balance de bienestar más positivo podemos agregar más factores de satisfacción extrínsecos, intrínsecos o transcendentales, según el caso o interés de las personas. Daniel H. Pink en su libro Drive nos dice que los trabajos menos rutinarios deben tender a ser motivados con satisfacciones intrínsecas o transcendentales para no matar la creatividad.[1]

Asimismo, debemos intentar disminuir todo posible malestar de seguir el proceso en la forma deseada, en especial si lo comparamos sobre otras alternativas de lograr lo mismo. Hoy, por ejemplo, yo hago todos mis trámites bancarios por internet porque me evita invertir tiempo en traslados y colas. Siguiendo este ejemplo, algo que siempre debemos buscar hacer es que el proceso propuesto sea tan sencillo (o sea, requiriendo el menor esfuerzo) que lo haga el más deseable a seguir.

> “Las cuatro leyes del cambio de comportamiento: 1) Hazlo obvio. 2) Hazlo atractivo. 3) Hazlo fácil. 4) Hazlo satisfactorio.” – James Clear

Por otro lado, cuando es difícil hacer que el proceso sea sencillo, cómodo, atractivo o satisfactorio, puedo intencionalmente agregar inconveniencias o hasta malestares si el proceso oficial no es seguido, reforzadores negativos, tanto que el balance de bienestar siga siendo a favor de seguir la ruta establecida. Esto equivale a poner un muro en el flujo de un río para desviar su dirección. Un ejemplo es el uso de equipo de protección personal (EPP) en zonas de construcción. En general, es incómodo usarlo y más confortable el no hacerlo. Por eso se suele penalizar a quien no lo usa.

También se suele complementar esta medida con recordatorios del daño que pueden recibir si hay un incidente y no se está usando el EPP. Con estas acciones se balancea la ecuación de bienestar, ya que será más “doloroso” recibir el castigo por no utilizar el EPP que se suma al estar consciente de la potencial afectación de un accidente versus la incomodidad de usar dicho equipo[2].

Los errores más frecuentes que he encontrado en procesos que fallan en su balance de bienestar para con el usuario han sido porque:

- Se pide hacer más de lo factible o posible. Esto equivale a una necesidad de esfuerzo infinito para lograr el proceso o resultado con ninguna satisfacción posible pues no se podrá hacer.
- Nunca se reconoce a la persona por seguir el proceso y conseguir el resultado.
- Se pide que se hagan cosas que son innecesarias, que requieren esfuerzo excesivo o que tienen muchos pasos que podrían evitarse. Es decir, el proceso no está optimizado. Hay muchos que se sienten frustrados (i.e. malestar) cuando se nos pide invertir tiempo en trabajo que no agrega valor (yo soy uno de ellos).
- Nunca se revisa si el procedimiento es seguido, por tanto, no hay reconocimiento o interés por el mismo, así que se llega a creer que no importa y se distorsiona con el tiempo.
- Se entrega solo reconocimiento extrínseco que a la larga pierde su atracción ya que se considera ya merecido (entitlement).
- El contexto del proceso no es explicado, por ende, la persona que lo ejecuta no sabe del bien o mal que crea al seguirlo o no.
- No hay análisis, interés o consecuencias si el proceso no es cumplido.
- Todo proceso se quiere forzar a base de castigos en lugar de hacerlos atractivos.

En el futuro, cuando quieras implementar un proceso nuevo o veas que uno existente no se está siguiendo, evalúa si está diseñado para seres humanos o bien para vulcanos, androides u otro personaje de la ciencia ficción.

[1] Una nota de cuidado: hay un mínimo de beneficios extrínsecos esperados para cierto tipo de trabajo, pero es insostenible a la larga el pensar en dar solo este tipo de incentivos, en especial si se busca crear organizaciones de excelencia continua (leer el artículo: ¿Por qué ser excelente si puedo ser solo “OK”?).

[2] Recomiendo minimizar al máximo las opciones que impliquen castigo, ya que podemos terminar creando un ambiente represivo y desagradable. Un ambiente represivo equivale a cercar al rio por todos lados sin dejarle ninguna salida; tarde o temprano el agua encontrará cómo escaparse y no será en forma tranquila. Si estás usando muchos castigos algo mal estás haciendo.$md$, 'Federico de las Casas', 'Operations Director', 'Desarrollo organizacional', true, '2019-07-17 09:00:00-06');

insert into public.articulos (slug, titulo, resumen, contenido, autor, autor_cargo, categoria, publicado, publicado_at)
values ('organizacion-exitosa', 'Los tres indispensables para una organización exitosa', 'Semilla correcta, terreno fértil y mucha atención: tres condiciones que definen si una organización florece o se marchita.', $md$Hace un tiempo me pidieron que explique cómo es que habíamos logrado en cierta fábrica tan espectaculares logros sostenidos cuando solo tres años antes esta operación era considerada un gran problema.

A lo largo de los años en esta planta se implementaron muchos de los programas de moda conocidos: TQM, Six Sigma, MRPII, Kaizen, TPM, ISO 9001, etc., casi todos ellos con buenos efectos, pero una y otra vez los resultados y la moral volvían a caer a niveles incluso peores que antes… pero esta vez no. ¿Qué cosa se estaba haciendo de manera distinta?

Hay tres cosas, tres puntos indispensables, que definirán el éxito de una organización como fue en este caso. Otras cosas serán necesarias, pero sin estas tres, tarde o temprano, la organización se marchitará y tal vez llegue a extinguirse.

La primera clave es tener las semillas correctas. La segunda es crear un terreno fértil. Y la tercera es darle mucha atención.

## La semilla correcta

Seleccionar la semilla correcta es tener a la gente correcta para el negocio en el que estamos, tanto técnica como culturalmente. ¿Me servirán un grupo de artistas, digamos pintores, para mi empresa?

Depende de la empresa. Si la idea es montar una galería de arte, probablemente sí. Si es enviar un cohete a Marte, seguro que no. Por otro lado, si bien el fit técnico es muy importante lo es más el fit cultural. ¿Tengo el estilo de trabajadores y, en especial, de líderes que se necesitan? ¿Encajan con los valores de la empresa? Si no tengo las semillas adecuadas, nunca tendré la cosecha esperada.

## Terreno fértil

Crear un terreno fértil es crear una cultura donde la gente florezca, donde los trabajadores crezcan profesionalmente y se los aproveche al máximo. Muchos hemos conocido o escuchado de empresas con culturas castrantes donde ni la mejor semilla podrá germinar. Una cultura fértil es una cultura donde el trato sea de adulto a adulto, donde ni el miedo ni la política domina lo que se dice o no, donde hay trato justo y respetuoso, donde hay meritocracia de ideas, donde hay confianza para mostrar vulnerabilidad y pedir ayuda, donde se fomenta entender la realidad por más dura que sea, donde se premia más el trabajo en equipo y la creación de sistemas que el heroísmo individual, donde se empodera a las personas, donde se espera una gran actitud de servicio con los clientes, entre departamentos y en especial en sus líderes (líderes servidores), y donde se exige que todos sean responsables (accountables) de sus acciones, inacciones y resultados.

## Mucha Atención

Finalmente, podemos haber sembrado la mejor semilla en un terreno muy fértil, pero también será necesario un cuidado constante, día tras día, para asegurar que dé buenos frutos. Sin esto, muchas cosas podrán dañar la cosecha. Este cuidado son los sistemas de gestión y el liderazgo en el piso. Una organización de tamaño mediano o grande sin sistemas de gestión es como un barco sin instrumentos, peor aún, sin poder hacer correcciones de rumbo quedando a merced de la corriente. Los sistemas de gestión incluyen los sistemas de indicadores, los sistemas de seguimiento, los análisis de causa raíz, la gestión de mejora, las encuestas de salud, etc. Con esto, el capitán del barco sabe con un 80% de certeza que su barco llegará a puerto o, en todo caso, qué cosas corregir para que así sea. Sin embargo, los sistemas de gestión no son nunca perfectos ni abarcan el 100% de todo. Hay cosas que ocurren que no son medidas o, incluso, no son medibles pero que pueden traer problemas si no las vemos a tiempo. Para ello, el capitán de un barco hace inspecciones, camina y observa, habla y escucha a su tripulación. Puede tocar una pared y notar que está más caliente de lo que debería. O escuchar el malestar de su gente por la comida del barco. Esto es a lo que alguna vez se buscó con los conceptos de “Gerenciar caminando”, “Gemba Walk”, “The smell of the place” e ideas similares. Para ponerlo en forma simple la necesidad es de estar en contacto real con tu gente, clientes, proveedores u otros stakeholders. Si bien no se puede dirigir una empresa sin los sistemas de gestión, tampoco se tendrá una visión completa del barco si no se sale de la cabina del piloto. Se debe asegurar que “la música” de los sistemas de gestión va con “la letra” de la realidad de la operación. Muchas guerras fracasaron porque sus líderes estuvieron ciegos a la realidad en las trincheras —Vietnam siendo una de ellas.

Esta fábrica que mencioné al inicio siguió manteniendo los tres indispensables por varios años más, se convirtió en un referente mundial y aún iba mejorando la última vez que supe de ella. Seguramente así continuará mientras siga con las semillas correctas en terreno fértil y con sistemas y líderes que le den mucha atención.$md$, 'Federico de las Casas', 'Operations Director', 'Desarrollo organizacional', true, '2019-07-10 09:00:00-06');

insert into public.articulos (slug, titulo, resumen, contenido, autor, autor_cargo, categoria, publicado, publicado_at)
values ('todo-proceso-de-cambio', 'Los siete pasos de todo proceso de cambio', 'Todo proceso de cambio, mejora o búsqueda de una nueva meta se basa en siete pasos. Una guía práctica para recorrerlos.', $md$1. Entender dónde estás en este momento. Este es, probablemente, el paso más importante. Muchas acciones se toman sin entender qué es lo que realmente está pasando, el porqué de la situación de hoy. Avanzar sin entender sería como escoger una medicina sin saber cuál es la enfermedad. Ve al Gemba, mira que pasa y entiende porqué, antes de querer cambiarlo.

2. Definir dónde quieres estar en el futuro, tu meta, y para cuándo. Otro motivo por el que no llegaré a mi destino es, sin duda, no saber cuál es. Por eso, es importante definir ese destino de manera que todos lo entiendan. Hay casos en que la meta es muy concreta y clara, por ejemplo, doblar las ventas para el siguiente año, y otros en que es más “aspiracional”, así que debe describirse de modo que sea inspiradora, como por ejemplo convertirse en los mejores proveedores de un servicio particular de todo el país. Sin embargo, en este segundo caso debes asegurar de detallar de manera objetiva y medible qué indicadores te dirán si llegaste a la meta y además comenzar entendiendo la brecha de estos versus la situación actual. No debes avanzar más hasta saber que puedes medir o definir objetivamente lo que se considerará éxito.

3. Decidir qué estrategia o estrategias usarás para cerrar la brecha o diferencias encontradas; es decir, definir tu plan. Nos toca decidir la estrategia o plan para lograr la meta. Esto dependerá mucho de cada caso, pero siempre es bueno “escuchar”. Escuchar a los clientes, a los usuarios, a los trabajadores, a los expertos, etc. y luego decidir cuál se cree que es el mejor camino. En proyectos que involucran a mucha gente y un largo viaje, un tema importante es considerar qué reconocimiento se le dará a los que van haciendo la diferencia durante el camino y al alcanzar la meta.

4. Desarrollar o dividir el plan en pasos y roles administrables. Asumiendo que este cambio es algo complejo, debemos dividirlo en partes administrables, tal vez con hitos celebrables a lo largo del tiempo, asignar responsabilidades y —muy importante— definir quién será el líder o accountable del proyecto entero (ver mi artículo al respecto).

5. ¡Comenzar! Suena muy obvio, pero igual hay que considerarlo relevante, porque suele aparecer cierta inercia inicial que romper para empezar, en especial cuando el camino no será fácil o divertido, como en el caso de la dieta que siempre quiero comenzar… mañana.

6. Monitorizar o monitorear el ritmo de avance y desviaciones versus el plan y el objetivo. Este es, probablemente, el segundo paso más importante. Hay un dicho militar que sostiene: “Ningún plan soporta el contacto con el enemigo”. Algo cambiará, algo no vimos, algo se nos olvidó. Por eso, debemos definir cómo se hará el seguimiento del avance, quién lo hará y con qué frecuencia. El accountable es, finalmente, el que debe dar la alarma si nos estamos desviando del objetivo o estamos yendo a un ritmo no deseado. Muy importante es no engañarnos: acción no es lo mismo que progreso. Si bien debemos medir el avance del plan mismo, o sea, si estamos cumpliendo con implementar las acciones acordadas, también, y más importante, debemos medir si estamos o no acercándonos a la meta. Por ejemplo, si el proyecto era para mejorar la moral de un área, debemos examinar si estamos implementando los cambios propuestos pero, sobre todo, si la moral va subiendo y al ritmo que queremos.

7. Ajustar el plan según los aprendizajes de la monitorización u otras enseñanzas que surjan en el camino. Este es lo que asegura el éxito: corregir lo necesario para seguir en rumbo. Estas correcciones vienen mayormente de los aprendizajes del paso anterior, pero también de información nueva que pueda llegarnos por otras fuentes en medio del proyecto. Aquí es fundamental no casarse a ciegas con el plan y no dejar de ver lo que la data y la ruta nos están diciendo. Lo que haya que corregir, cambiar, mejorar, incluir o detener del plan se debe hacer para llegar a la meta; por eso es tan importante tener dicha meta clara y muy presente. He visto compañías tan comprometidas con el lanzamiento de un producto nuevo que se volvieron ciegas a que el objetivo era vender más y no hacer el lanzamiento. Cuando en el camino algo anunciaba que el objetivo no se lograría, se ignoraba, probablemente debido a un sesgo de escalada de compromiso.

Ya sabes, para tu siguiente expedición, entiende tu punto de partida, define tu meta y cómo llegarás ahí; divide tu plan en pasos manejables, comienza a caminar, ve midiendo tu progreso versus el plan y la meta, y corrige según lo que vayas descubriendo durante la marcha.

Una última recomendación: ¡diviértete en el camino!$md$, 'Federico de las Casas', 'Operations Director', 'Desarrollo organizacional', true, '2019-07-03 09:00:00-06');
