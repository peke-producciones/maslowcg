
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "ajustes": {
                  Row: {
                    "clave": string,"descripcion": string | null,"updated_at": string,"valor": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "clave": string,"descripcion"?: string | null,"updated_at"?: string,"valor": NonNullable<Json>
                  }
                  Update: {
                    "clave"?: string,"descripcion"?: string | null,"updated_at"?: string,"valor"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"alertas": {
                  Row: {
                    "activa": boolean,"areas": (number)[],"candidato_id": string,"ciudades": (string)[],"created_at": string,"frecuencia": string,"id": string,"modalidades": (Database["public"]['Enums']["modalidad"])[],"nombre": string,"texto": string | null,"tipos": (Database["public"]['Enums']["tipo_vacante"])[],"ultima_enviada_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activa"?: boolean,"areas"?: (number)[],"candidato_id": string,"ciudades"?: (string)[],"created_at"?: string,"frecuencia"?: string,"id"?: string,"modalidades"?: (Database["public"]['Enums']["modalidad"])[],"nombre"?: string,"texto"?: string | null,"tipos"?: (Database["public"]['Enums']["tipo_vacante"])[],"ultima_enviada_at"?: string | null
                  }
                  Update: {
                    "activa"?: boolean,"areas"?: (number)[],"candidato_id"?: string,"ciudades"?: (string)[],"created_at"?: string,"frecuencia"?: string,"id"?: string,"modalidades"?: (Database["public"]['Enums']["modalidad"])[],"nombre"?: string,"texto"?: string | null,"tipos"?: (Database["public"]['Enums']["tipo_vacante"])[],"ultima_enviada_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "alertas_candidato_id_fkey"
      columns: ["candidato_id"]
isOneToOne: false
      referencedRelation: "candidatos"
      referencedColumns: ["id"]
    }
                  ]
                },"areas": {
                  Row: {
                    "id": number,"nombre": string,"orden": number,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"nombre": string,"orden"?: number,"slug": string
                  }
                  Update: {
                    "id"?: never,"nombre"?: string,"orden"?: number,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"articulos": {
                  Row: {
                    "autor": string | null,"autor_cargo": string | null,"categoria": string | null,"contenido": string,"created_at": string,"id": string,"imagen_alt": string | null,"imagen_url": string | null,"publicado": boolean,"publicado_at": string | null,"resumen": string | null,"slug": string,"titulo": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor"?: string | null,"autor_cargo"?: string | null,"categoria"?: string | null,"contenido"?: string,"created_at"?: string,"id"?: string,"imagen_alt"?: string | null,"imagen_url"?: string | null,"publicado"?: boolean,"publicado_at"?: string | null,"resumen"?: string | null,"slug": string,"titulo": string,"updated_at"?: string
                  }
                  Update: {
                    "autor"?: string | null,"autor_cargo"?: string | null,"categoria"?: string | null,"contenido"?: string,"created_at"?: string,"id"?: string,"imagen_alt"?: string | null,"imagen_url"?: string | null,"publicado"?: boolean,"publicado_at"?: string | null,"resumen"?: string | null,"slug"?: string,"titulo"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"bitacora": {
                  Row: {
                    "accion": string,"actor_id": string | null,"created_at": string,"detalle": NonNullable<Json>,"entidad": string,"entidad_id": string | null,"id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "accion": string,"actor_id"?: string | null,"created_at"?: string,"detalle"?: NonNullable<Json>,"entidad": string,"entidad_id"?: string | null,"id"?: never
                  }
                  Update: {
                    "accion"?: string,"actor_id"?: string | null,"created_at"?: string,"detalle"?: NonNullable<Json>,"entidad"?: string,"entidad_id"?: string | null,"id"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "bitacora_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bitacora_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    }
                  ]
                },"candidatos": {
                  Row: {
                    "aviso_retencion_at": string | null,"busca": (Database["public"]['Enums']["tipo_vacante"])[],"carrera": string | null,"ciudad": string | null,"consentimiento_at": string | null,"consentimiento_version": string | null,"created_at": string,"cv_actualizado_at": string | null,"cv_nombre": string | null,"cv_path": string | null,"estado": string | null,"fecha_nacimiento": string | null,"foto_path": string | null,"habilidades": (string)[],"id": string,"idiomas": NonNullable<Json>,"linkedin_url": string | null,"modalidades": (Database["public"]['Enums']["modalidad"])[],"nivel_estudios": string | null,"presentacion": string | null,"semestre": number | null,"ultima_actividad_at": string,"universidad": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "aviso_retencion_at"?: string | null,"busca"?: (Database["public"]['Enums']["tipo_vacante"])[],"carrera"?: string | null,"ciudad"?: string | null,"consentimiento_at"?: string | null,"consentimiento_version"?: string | null,"created_at"?: string,"cv_actualizado_at"?: string | null,"cv_nombre"?: string | null,"cv_path"?: string | null,"estado"?: string | null,"fecha_nacimiento"?: string | null,"foto_path"?: string | null,"habilidades"?: (string)[],"id": string,"idiomas"?: NonNullable<Json>,"linkedin_url"?: string | null,"modalidades"?: (Database["public"]['Enums']["modalidad"])[],"nivel_estudios"?: string | null,"presentacion"?: string | null,"semestre"?: number | null,"ultima_actividad_at"?: string,"universidad"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "aviso_retencion_at"?: string | null,"busca"?: (Database["public"]['Enums']["tipo_vacante"])[],"carrera"?: string | null,"ciudad"?: string | null,"consentimiento_at"?: string | null,"consentimiento_version"?: string | null,"created_at"?: string,"cv_actualizado_at"?: string | null,"cv_nombre"?: string | null,"cv_path"?: string | null,"estado"?: string | null,"fecha_nacimiento"?: string | null,"foto_path"?: string | null,"habilidades"?: (string)[],"id"?: string,"idiomas"?: NonNullable<Json>,"linkedin_url"?: string | null,"modalidades"?: (Database["public"]['Enums']["modalidad"])[],"nivel_estudios"?: string | null,"presentacion"?: string | null,"semestre"?: number | null,"ultima_actividad_at"?: string,"universidad"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "candidatos_id_fkey"
      columns: ["id"]
isOneToOne: true
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "candidatos_id_fkey"
      columns: ["id"]
isOneToOne: true
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    }
                  ]
                },"contactos": {
                  Row: {
                    "atendido": boolean,"atendido_por": string | null,"ciudad": string | null,"consentimiento_at": string,"correo": string,"created_at": string,"empresa": string | null,"id": string,"mensaje": string,"nombre": string,"notas": string | null,"servicio": string | null,"telefono": string | null,"utm_source": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "atendido"?: boolean,"atendido_por"?: string | null,"ciudad"?: string | null,"consentimiento_at"?: string,"correo": string,"created_at"?: string,"empresa"?: string | null,"id"?: string,"mensaje": string,"nombre": string,"notas"?: string | null,"servicio"?: string | null,"telefono"?: string | null,"utm_source"?: string | null
                  }
                  Update: {
                    "atendido"?: boolean,"atendido_por"?: string | null,"ciudad"?: string | null,"consentimiento_at"?: string,"correo"?: string,"created_at"?: string,"empresa"?: string | null,"id"?: string,"mensaje"?: string,"nombre"?: string,"notas"?: string | null,"servicio"?: string | null,"telefono"?: string | null,"utm_source"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "contactos_atendido_por_fkey"
      columns: ["atendido_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contactos_atendido_por_fkey"
      columns: ["atendido_por"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    }
                  ]
                },"contenido_sitio": {
                  Row: {
                    "actualizado_por": string | null,"clave": string,"descripcion": string | null,"updated_at": string,"valor": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_por"?: string | null,"clave": string,"descripcion"?: string | null,"updated_at"?: string,"valor": string
                  }
                  Update: {
                    "actualizado_por"?: string | null,"clave"?: string,"descripcion"?: string | null,"updated_at"?: string,"valor"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contenido_sitio_actualizado_por_fkey"
      columns: ["actualizado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "contenido_sitio_actualizado_por_fkey"
      columns: ["actualizado_por"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    }
                  ]
                },"correos": {
                  Row: {
                    "asunto": string,"created_at": string,"enviado_por": string | null,"error": string | null,"estado": string,"id": string,"para": string,"plantilla_id": string | null,"postulacion_id": string | null,"proveedor_id": string | null,"tipo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "asunto": string,"created_at"?: string,"enviado_por"?: string | null,"error"?: string | null,"estado"?: string,"id"?: string,"para": string,"plantilla_id"?: string | null,"postulacion_id"?: string | null,"proveedor_id"?: string | null,"tipo": string
                  }
                  Update: {
                    "asunto"?: string,"created_at"?: string,"enviado_por"?: string | null,"error"?: string | null,"estado"?: string,"id"?: string,"para"?: string,"plantilla_id"?: string | null,"postulacion_id"?: string | null,"proveedor_id"?: string | null,"tipo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "correos_enviado_por_fkey"
      columns: ["enviado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "correos_enviado_por_fkey"
      columns: ["enviado_por"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    },{
      foreignKeyName: "correos_plantilla_id_fkey"
      columns: ["plantilla_id"]
isOneToOne: false
      referencedRelation: "plantillas_correo"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "correos_postulacion_id_fkey"
      columns: ["postulacion_id"]
isOneToOne: false
      referencedRelation: "postulaciones"
      referencedColumns: ["id"]
    }
                  ]
                },"etiquetas_postulacion": {
                  Row: {
                    "autor_id": string | null,"created_at": string,"etiqueta": string,"postulacion_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"created_at"?: string,"etiqueta": string,"postulacion_id": string
                  }
                  Update: {
                    "autor_id"?: string | null,"created_at"?: string,"etiqueta"?: string,"postulacion_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "etiquetas_postulacion_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "etiquetas_postulacion_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    },{
      foreignKeyName: "etiquetas_postulacion_postulacion_id_fkey"
      columns: ["postulacion_id"]
isOneToOne: false
      referencedRelation: "postulaciones"
      referencedColumns: ["id"]
    }
                  ]
                },"eventos": {
                  Row: {
                    "created_at": string,"fuente": string,"id": number,"referente": string | null,"tipo": Database["public"]['Enums']["tipo_evento"],"utm_campaign": string | null,"utm_medium": string | null,"utm_source": string | null,"vacante_id": string | null,"visitante": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"fuente"?: string,"id"?: never,"referente"?: string | null,"tipo": Database["public"]['Enums']["tipo_evento"],"utm_campaign"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"vacante_id"?: string | null,"visitante"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"fuente"?: string,"id"?: never,"referente"?: string | null,"tipo"?: Database["public"]['Enums']["tipo_evento"],"utm_campaign"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"vacante_id"?: string | null,"visitante"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "eventos_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: false
      referencedRelation: "vacantes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["id"]
    }
                  ]
                },"favoritos": {
                  Row: {
                    "candidato_id": string,"created_at": string,"vacante_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "candidato_id": string,"created_at"?: string,"vacante_id": string
                  }
                  Update: {
                    "candidato_id"?: string,"created_at"?: string,"vacante_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "favoritos_candidato_id_fkey"
      columns: ["candidato_id"]
isOneToOne: false
      referencedRelation: "candidatos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favoritos_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: false
      referencedRelation: "vacantes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "favoritos_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["id"]
    }
                  ]
                },"historial_etapas": {
                  Row: {
                    "a": Database["public"]['Enums']["etapa_postulacion"],"autor_id": string | null,"created_at": string,"de": Database["public"]['Enums']["etapa_postulacion"] | null,"id": number,"postulacion_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "a": Database["public"]['Enums']["etapa_postulacion"],"autor_id"?: string | null,"created_at"?: string,"de"?: Database["public"]['Enums']["etapa_postulacion"] | null,"id"?: never,"postulacion_id": string
                  }
                  Update: {
                    "a"?: Database["public"]['Enums']["etapa_postulacion"],"autor_id"?: string | null,"created_at"?: string,"de"?: Database["public"]['Enums']["etapa_postulacion"] | null,"id"?: never,"postulacion_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "historial_etapas_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "historial_etapas_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    },{
      foreignKeyName: "historial_etapas_postulacion_id_fkey"
      columns: ["postulacion_id"]
isOneToOne: false
      referencedRelation: "postulaciones"
      referencedColumns: ["id"]
    }
                  ]
                },"notas_postulacion": {
                  Row: {
                    "autor_id": string | null,"created_at": string,"id": string,"postulacion_id": string,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"created_at"?: string,"id"?: string,"postulacion_id": string,"texto": string
                  }
                  Update: {
                    "autor_id"?: string | null,"created_at"?: string,"id"?: string,"postulacion_id"?: string,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notas_postulacion_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notas_postulacion_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    },{
      foreignKeyName: "notas_postulacion_postulacion_id_fkey"
      columns: ["postulacion_id"]
isOneToOne: false
      referencedRelation: "postulaciones"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "activo": boolean,"apellidos": string,"correo": string,"created_at": string,"id": string,"nombre": string,"puesto": string | null,"rol": Database["public"]['Enums']["rol_usuario"],"telefono": string | null,"updated_at": string,"whatsapp": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"apellidos"?: string,"correo": string,"created_at"?: string,"id": string,"nombre"?: string,"puesto"?: string | null,"rol"?: Database["public"]['Enums']["rol_usuario"],"telefono"?: string | null,"updated_at"?: string,"whatsapp"?: string | null
                  }
                  Update: {
                    "activo"?: boolean,"apellidos"?: string,"correo"?: string,"created_at"?: string,"id"?: string,"nombre"?: string,"puesto"?: string | null,"rol"?: Database["public"]['Enums']["rol_usuario"],"telefono"?: string | null,"updated_at"?: string,"whatsapp"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"plantillas_correo": {
                  Row: {
                    "activa": boolean,"asunto": string,"creada_por": string | null,"created_at": string,"cuerpo": string,"etapa": Database["public"]['Enums']["etapa_postulacion"] | null,"id": string,"nombre": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "activa"?: boolean,"asunto": string,"creada_por"?: string | null,"created_at"?: string,"cuerpo": string,"etapa"?: Database["public"]['Enums']["etapa_postulacion"] | null,"id"?: string,"nombre": string,"updated_at"?: string
                  }
                  Update: {
                    "activa"?: boolean,"asunto"?: string,"creada_por"?: string | null,"created_at"?: string,"cuerpo"?: string,"etapa"?: Database["public"]['Enums']["etapa_postulacion"] | null,"id"?: string,"nombre"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "plantillas_correo_creada_por_fkey"
      columns: ["creada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "plantillas_correo_creada_por_fkey"
      columns: ["creada_por"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    }
                  ]
                },"postulaciones": {
                  Row: {
                    "candidato_id": string,"consentimiento_at": string,"created_at": string,"cv_path": string | null,"etapa": Database["public"]['Enums']["etapa_postulacion"],"fuente": string | null,"id": string,"mensaje": string | null,"updated_at": string,"utm_campaign": string | null,"utm_medium": string | null,"utm_source": string | null,"vacante_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "candidato_id": string,"consentimiento_at"?: string,"created_at"?: string,"cv_path"?: string | null,"etapa"?: Database["public"]['Enums']["etapa_postulacion"],"fuente"?: string | null,"id"?: string,"mensaje"?: string | null,"updated_at"?: string,"utm_campaign"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"vacante_id": string
                  }
                  Update: {
                    "candidato_id"?: string,"consentimiento_at"?: string,"created_at"?: string,"cv_path"?: string | null,"etapa"?: Database["public"]['Enums']["etapa_postulacion"],"fuente"?: string | null,"id"?: string,"mensaje"?: string | null,"updated_at"?: string,"utm_campaign"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"vacante_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "postulaciones_candidato_id_fkey"
      columns: ["candidato_id"]
isOneToOne: false
      referencedRelation: "candidatos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "postulaciones_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: false
      referencedRelation: "vacantes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "postulaciones_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["id"]
    }
                  ]
                },"rate_limits": {
                  Row: {
                    "clave": string,"conteo": number,"ventana": string
                  }
                  ComputedFields: never
                  Insert: {
                    "clave": string,"conteo"?: number,"ventana": string
                  }
                  Update: {
                    "clave"?: string,"conteo"?: number,"ventana"?: string
                  }
                  Relationships: [
                    
                  ]
                },"vacantes": {
                  Row: {
                    "actividades": string | null,"apoyo_a_convenir": boolean,"apoyo_max": number | null,"apoyo_min": number | null,"area_id": number | null,"busqueda": unknown,"carreras": (string)[],"cerrada_at": string | null,"ciudad": string,"creada_por": string | null,"created_at": string,"descripcion_empresa": string,"es_demo": boolean,"estado": string,"estatus": Database["public"]['Enums']["estatus_vacante"],"horario": string | null,"id": string,"legacy_id": number | null,"modalidad": Database["public"]['Enums']["modalidad"],"prestaciones": string | null,"publicada_at": string | null,"reclutador_id": string | null,"requisitos": string | null,"resumen": string | null,"slug": string,"tipo": Database["public"]['Enums']["tipo_vacante"],"titulo": string,"updated_at": string,"vacantes_disponibles": number,"vence_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actividades"?: string | null,"apoyo_a_convenir"?: boolean,"apoyo_max"?: number | null,"apoyo_min"?: number | null,"area_id"?: number | null,"busqueda"?: never,"carreras"?: (string)[],"cerrada_at"?: string | null,"ciudad": string,"creada_por"?: string | null,"created_at"?: string,"descripcion_empresa"?: string,"es_demo"?: boolean,"estado"?: string,"estatus"?: Database["public"]['Enums']["estatus_vacante"],"horario"?: string | null,"id"?: string,"legacy_id"?: number | null,"modalidad"?: Database["public"]['Enums']["modalidad"],"prestaciones"?: string | null,"publicada_at"?: string | null,"reclutador_id"?: string | null,"requisitos"?: string | null,"resumen"?: string | null,"slug": string,"tipo": Database["public"]['Enums']["tipo_vacante"],"titulo": string,"updated_at"?: string,"vacantes_disponibles"?: number,"vence_at"?: string | null
                  }
                  Update: {
                    "actividades"?: string | null,"apoyo_a_convenir"?: boolean,"apoyo_max"?: number | null,"apoyo_min"?: number | null,"area_id"?: number | null,"busqueda"?: never,"carreras"?: (string)[],"cerrada_at"?: string | null,"ciudad"?: string,"creada_por"?: string | null,"created_at"?: string,"descripcion_empresa"?: string,"es_demo"?: boolean,"estado"?: string,"estatus"?: Database["public"]['Enums']["estatus_vacante"],"horario"?: string | null,"id"?: string,"legacy_id"?: number | null,"modalidad"?: Database["public"]['Enums']["modalidad"],"prestaciones"?: string | null,"publicada_at"?: string | null,"reclutador_id"?: string | null,"requisitos"?: string | null,"resumen"?: string | null,"slug"?: string,"tipo"?: Database["public"]['Enums']["tipo_vacante"],"titulo"?: string,"updated_at"?: string,"vacantes_disponibles"?: number,"vence_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "vacantes_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "areas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacantes_creada_por_fkey"
      columns: ["creada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacantes_creada_por_fkey"
      columns: ["creada_por"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    },{
      foreignKeyName: "vacantes_reclutador_id_fkey"
      columns: ["reclutador_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacantes_reclutador_id_fkey"
      columns: ["reclutador_id"]
isOneToOne: false
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["reclutador_id"]
    }
                  ]
                },"vacantes_privado": {
                  Row: {
                    "contacto_correo": string | null,"contacto_nombre": string | null,"contacto_telefono": string | null,"empresa_cliente": string | null,"fecha_objetivo": string | null,"notas": string | null,"updated_at": string,"vacante_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "contacto_correo"?: string | null,"contacto_nombre"?: string | null,"contacto_telefono"?: string | null,"empresa_cliente"?: string | null,"fecha_objetivo"?: string | null,"notas"?: string | null,"updated_at"?: string,"vacante_id": string
                  }
                  Update: {
                    "contacto_correo"?: string | null,"contacto_nombre"?: string | null,"contacto_telefono"?: string | null,"empresa_cliente"?: string | null,"fecha_objetivo"?: string | null,"notas"?: string | null,"updated_at"?: string,"vacante_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vacantes_privado_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: true
      referencedRelation: "vacantes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vacantes_privado_vacante_id_fkey"
      columns: ["vacante_id"]
isOneToOne: true
      referencedRelation: "vacantes_publicas"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "vacantes_publicas": {
                  Row: {
                    "actividades": string | null,"apoyo_a_convenir": boolean,"apoyo_max": number | null,"apoyo_min": number | null,"area_id": number | null,"area_nombre": string | null,"area_slug": string | null,"busqueda": unknown,"carreras": (string)[],"ciudad": string,"descripcion_empresa": string,"es_demo": boolean,"estado": string,"estatus": Database["public"]['Enums']["estatus_vacante"],"horario": string | null,"id": string,"legacy_id": number | null,"modalidad": Database["public"]['Enums']["modalidad"],"prestaciones": string | null,"publicada_at": string | null,"reclutador_correo": string | null,"reclutador_id": string | null,"reclutador_nombre": string | null,"reclutador_whatsapp": string | null,"requisitos": string | null,"resumen": string | null,"slug": string,"tipo": Database["public"]['Enums']["tipo_vacante"],"titulo": string,"updated_at": string,"vacantes_disponibles": number,"vence_at": string | null
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "vacantes_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "areas"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            "admin_cambiar_usuario":
{ Args: { "p_activo"?: boolean,"p_id": string,"p_rol"?: Database["public"]['Enums']["rol_usuario"] }; Returns: undefined
                           },
"candidato_en_proceso":
{ Args: { "cid": string }; Returns: boolean
                           },
"candidato_relacionado":
{ Args: { "vid": string }; Returns: boolean
                           },
"consumir_rate_limit":
{ Args: { "p_clave": string,"p_maximo": number,"p_ventana_segundos": number }; Returns: boolean
                           },
"cvs_huerfanos":
{ Args: { "p_limite"?: number }; Returns: string[]
                           },
"es_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"es_staff":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"estadisticas":
{ Args: { "p_area"?: number,"p_demo"?: boolean,"p_desde": string,"p_hasta": string,"p_reclutador"?: string }; Returns: Json
                           },
"estadisticas_kpis":
{ Args: { "p_area": number,"p_demo": boolean,"p_desde": string,"p_hasta": string,"p_reclutador": string }; Returns: Json
                           },
"f_unaccent":
{ Args: { "texto": string }; Returns: string
                           },
"f_unir":
{ Args: { "arr": (string)[] }; Returns: string
                           },
"gestiona_postulacion":
{ Args: { "pid": string }; Returns: boolean
                           },
"gestiona_vacante":
{ Args: { "vid": string }; Returns: boolean
                           },
"mi_rol":
{ Args: Record<PropertyKey, never>; Returns: Database["public"]['Enums']["rol_usuario"]
                           },
"registrar_actividad":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"resolver_vacante":
{ Args: { "p_legacy"?: number,"p_slug"?: string }; Returns: {
              "area_id": number,"ciudad": string,"estatus": Database["public"]['Enums']["estatus_vacante"],"slug": string,"titulo": string
            }[]
                           },
"vacante_publicada":
{ Args: { "vid": string }; Returns: boolean
                           }
          }
          Enums: {
            "estatus_vacante": "borrador"|"en_aprobacion"|"publicada"|"pausada"|"cerrada"|"archivada","etapa_postulacion": "recibida"|"en_revision"|"entrevista"|"finalista"|"contratado"|"descartado","modalidad": "presencial"|"hibrido"|"remoto","rol_usuario": "candidato"|"reclutador"|"admin","tipo_evento": "vista_vacante"|"postulacion_iniciada"|"postulacion_enviada","tipo_vacante": "practicas"|"servicio_social"|"empleo"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "estatus_vacante": ["borrador", "en_aprobacion", "publicada", "pausada", "cerrada", "archivada"],"etapa_postulacion": ["recibida", "en_revision", "entrevista", "finalista", "contratado", "descartado"],"modalidad": ["presencial", "hibrido", "remoto"],"rol_usuario": ["candidato", "reclutador", "admin"],"tipo_evento": ["vista_vacante", "postulacion_iniciada", "postulacion_enviada"],"tipo_vacante": ["practicas", "servicio_social", "empleo"]
          }
        }
} as const
