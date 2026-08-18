import swaggerJsdoc from 'swagger-jsdoc';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LTI - Talent Tracking System API',
      version: '1.0.0',
      description: 'API para gestión de candidatos, educación, experiencia laboral y documentos',
      contact: {
        name: 'LTI Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3010',
        description: 'Servidor de desarrollo',
      },
      {
        url: 'https://api.lti.com',
        description: 'Servidor de producción',
      },
    ],
    components: {
      schemas: {
        Education: {
          type: 'object',
          required: ['institution', 'title', 'startDate'],
          properties: {
            institution: { type: 'string', maxLength: 100, description: 'Institución educativa' },
            title: { type: 'string', maxLength: 100, description: 'Título obtenido' },
            startDate: { type: 'string', format: 'date', example: '2015-09-01', description: 'Fecha de inicio (YYYY-MM-DD)' },
            endDate: { type: 'string', format: 'date', example: '2019-06-30', description: 'Fecha de finalización (YYYY-MM-DD). Opcional si la formación sigue en curso' },
          },
        },
        WorkExperience: {
          type: 'object',
          required: ['company', 'position', 'startDate'],
          properties: {
            company: { type: 'string', maxLength: 100, description: 'Empresa' },
            position: { type: 'string', maxLength: 100, description: 'Puesto ejercido' },
            description: { type: 'string', maxLength: 200, description: 'Descripción opcional del puesto' },
            startDate: { type: 'string', format: 'date', example: '2020-01-15', description: 'Fecha de inicio (YYYY-MM-DD)' },
            endDate: { type: 'string', format: 'date', example: '2023-12-31', description: 'Fecha de finalización (YYYY-MM-DD). Opcional si el trabajo sigue activo' },
          },
        },
        CV: {
          type: 'object',
          required: ['filePath', 'fileType'],
          properties: {
            filePath: { type: 'string', example: 'uploads/1712345678-cv.pdf', description: 'Ruta del archivo subido previamente en POST /upload' },
            fileType: { type: 'string', example: 'application/pdf', description: 'MIME type del CV. La historia de usuario exige PDF' },
          },
        },
        Candidate: {
          type: 'object',
          required: ['firstName', 'lastName', 'email'],
          properties: {
            id: { type: 'integer', description: 'ID único del candidato' },
            firstName: { type: 'string', minLength: 2, maxLength: 100, description: 'Nombre (solo letras y espacios)' },
            lastName: { type: 'string', minLength: 2, maxLength: 100, description: 'Apellido (solo letras y espacios)' },
            email: { type: 'string', format: 'email', description: 'Correo electrónico único' },
            phone: { type: 'string', example: '612345678', description: 'Teléfono opcional. Formato español: 9 dígitos que empiezan por 6, 7 o 9' },
            address: { type: 'string', maxLength: 100, description: 'Dirección de domicilio opcional' },
            educations: {
              type: 'array',
              description: 'Varias referencias de estudios realizados',
              items: { $ref: '#/components/schemas/Education' },
            },
            workExperiences: {
              type: 'array',
              description: 'Varias experiencias laborales',
              items: { $ref: '#/components/schemas/WorkExperience' },
            },
            cv: { $ref: '#/components/schemas/CV' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            error: { type: 'string' },
          },
        },
        FileUploadResponse: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            filename: { type: 'string' },
            path: { type: 'string' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './src/index.ts'],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
