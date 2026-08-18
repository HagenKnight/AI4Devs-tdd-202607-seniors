import { Router } from 'express';
import { addCandidate } from '../presentation/controllers/candidateController';

const router = Router();

/**
 * @openapi
 * /candidates:
 *   post:
 *     tags:
 *       - Candidatos
 *     summary: Registrar un candidato a una vacante
 *     description: |
 *       Permite al candidato registrar nombre, apellido, correo, teléfono y dirección,
 *       adjuntar la referencia de su CV (PDF), y añadir varias formaciones educativas
 *       y experiencias laborales.
 *       El teléfono, si se envía, debe ser un móvil/fijo español de 9 dígitos (6, 7 o 9).
 *       Las fechas usan formato YYYY-MM-DD. El CV se referencia con filePath y fileType
 *       obtenidos de POST /upload.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Candidate'
 *           example:
 *             firstName: "Juan"
 *             lastName: "Pérez"
 *             email: "juan.perez@example.com"
 *             phone: "612345678"
 *             address: "Calle Mayor 1, Madrid"
 *             educations:
 *               - institution: "Universidad Complutense"
 *                 title: "Ingeniería Informática"
 *                 startDate: "2015-09-01"
 *                 endDate: "2019-06-30"
 *               - institution: "UNED"
 *                 title: "Máster en Inteligencia Artificial"
 *                 startDate: "2019-09-01"
 *                 endDate: "2021-07-15"
 *             workExperiences:
 *               - company: "Acme S.L."
 *                 position: "Desarrollador Backend"
 *                 description: "APIs REST con Node.js"
 *                 startDate: "2019-09-01"
 *                 endDate: "2023-12-31"
 *               - company: "Globex"
 *                 position: "Ingeniero de Software"
 *                 startDate: "2024-01-08"
 *             cv:
 *               filePath: "uploads/1712345678-cv-juan.pdf"
 *               fileType: "application/pdf"
 *     responses:
 *       201:
 *         description: Candidato creado. El cuerpo es el registro persistido (incluye id).
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Candidate'
 *       400:
 *         description: Datos inválidos o correo duplicado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               validacion:
 *                 value:
 *                   message: "Error: Invalid email"
 *               emailDuplicado:
 *                 value:
 *                   message: "The email already exists in the database"
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', async (req, res) => {
  try {
    // console.log(req.body); //Just in case you want to inspect the request body
    const result = await addCandidate(req.body);
    res.status(201).send(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).send({ message: error.message });
    } else {
      res.status(500).send({ message: "An unexpected error occurred" });
    }
  }
});

export default router;
