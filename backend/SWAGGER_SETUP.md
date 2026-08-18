# Configuración de Swagger en LTI Backend

## Descripción

Se ha configurado **Swagger/OpenAPI 3.0** para documentar la API REST del backend de LTI. Esto permite visualizar, entender e interactuar con todos los endpoints disponibles a través de una interfaz web intuitiva.

## Acceso a la Documentación

Cuando el servidor está ejecutándose en desarrollo:

```bash
npm run dev
# o
npm start  # en producción
```

**Accede a la documentación en**: http://localhost:3010/api-docs

Verás una interfaz **Swagger UI** donde puedes:
- Ver todos los endpoints disponibles
- Leer la documentación de cada endpoint
- Probar los endpoints directamente desde el navegador
- Ver formatos de request/response

## Archivos Configurados

### 1. **`src/config/swagger.ts`** (Nuevo)
Archivo central de configuración de Swagger que define:
- Información general de la API
- Servidores disponibles (desarrollo y producción)
- Esquemas reutilizables (`Candidate`, `Error`, etc.)
- Paths donde buscar documentación (routes/*.ts)

### 2. **`src/index.ts`** (Actualizado)
- Import de Swagger UI y la configuración
- Middleware que monta Swagger en `/api-docs`
- Documentación JSDoc del endpoint `/upload`

### 3. **`src/routes/candidateRoutes.ts`** (Actualizado)
- Documentación completa JSDoc del endpoint `POST /candidates`
- Incluye descripción, parámetros, ejemplos y respuestas

## Estructura de la Documentación

La documentación se escribe en comentarios **JSDoc** siguiendo el estándar OpenAPI 3.0:

```typescript
/**
 * @openapi
 * /ruta:
 *   metodo:
 *     tags:
 *       - Categoría
 *     summary: Resumen corto
 *     description: Descripción detallada
 *     requestBody: { ... }
 *     responses:
 *       200: { ... }
 *       400: { ... }
 */
```

## Cómo Agregar Documentación a Nuevos Endpoints

1. **En tu archivo de rutas** (ej: `src/routes/candidateRoutes.ts`), antes de definir el router, agrega:

```typescript
/**
 * @openapi
 * /candidates/{id}:
 *   get:
 *     tags:
 *       - Candidatos
 *     summary: Obtener candidato por ID
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID del candidato
 *     responses:
 *       200:
 *         description: Candidato encontrado
 *       404:
 *         description: Candidato no encontrado
 */
router.get('/:id', async (req, res) => {
  // implementación
});
```

2. **Compila y ejecuta**:
```bash
npm run dev
```

3. **Accede a** http://localhost:3010/api-docs para ver los cambios

## Instalaciones Realizadas

```bash
npm install @types/swagger-ui-express
npm install --save-dev @types/swagger-jsdoc
```

> Nota: `swagger-jsdoc` y `swagger-ui-express` ya estaban instalados en el proyecto.

## Referencias Útiles

- [OpenAPI 3.0 Specification](https://spec.openapis.org/oas/v3.0.3)
- [Swagger JSDoc Documentation](https://github.com/Surnet/swagger-jsdoc)
- [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express)

## Tips

- **Actualización automática**: En modo desarrollo (`npm run dev`), los cambios en la documentación se reflejan al recargar la página.
- **Testing**: Usa la UI de Swagger para probar endpoints sin necesidad de herramientas como Postman.
- **Esquemas reutilizables**: Define esquemas en `src/config/swagger.ts` y reutilízalos con `$ref: '#/components/schemas/NombreEsquema'`

## Troubleshooting

**¿No aparecen mis cambios en Swagger?**
- Asegúrate de que el archivo está en la ruta especificada en `apis` (ej: `./src/routes/*.ts`)
- Recarga la página http://localhost:3010/api-docs
- En producción, reconstruye con `npm run build`

**¿Errores de TypeScript?**
- Verifica que tengas `@types/swagger-jsdoc` y `@types/swagger-ui-express` instalados
- Ejecuta `npm run build` para compilar
