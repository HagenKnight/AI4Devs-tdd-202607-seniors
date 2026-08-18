# Prompt 1

Eres experto en testing para el proyecto actual, @backend creado en NodeJs, usando jest.

La historia de usuario es: 
Como candidato a una vacante laboral, deseo llenar mis datos personales como Nombre, apelido, correo, teléfono y dirección de domicilio, agregar mi CV en formato PDF, añadir varias referencias de estudios realizados, donde registro Institución, Título, fecha de inicio y fecha de finalización de la formación educativa., y poder añadir varias experiencias laborales donde relacione la empresa, el puesto que ejercí, la fecha de inicio y la fecha de finalización de dicho trabajo.

escribe tests unitarios que garanticen los criterios de aceptación se cumplen. Utilza buenas prácticas de testing:
* describe/it con nombre descriptivos, mocks de data cuando sea estrictamente necesario
* Añade casos límite segpun consideres 
* Añade comentarios para aclarar a qué criterio de aceptación corresponde cada test.
Contexto del proyecto está en @CLAUDE.md 
confirma si la documentación de @backend/src/routes/candidateRoutes.ts insertada por swagger es suficiente o se debe actualizar

el resultado de los test, insertalos en @backend/src/tests/tests-iniciales.test.ts 

# Prompt 2
Agrega un caso de prueba donde el documento que se carga es un archivo DOCX, cuya descripción será "Archivo CV formato no esperado"

## Respuesta del copiloto

El validador (validator.ts:74-78) solo comprueba que filePath y fileType sean cadenas no vacías; no restringe a PDF. Y fileUploadService.ts:15 acepta explícitamente el mimetype DOCX. Así que un DOCX pasa la validación pese a que el criterio de aceptación habla de PDF. Añado el caso documentando exactamente eso.

Qué se añadió

En backend/src/tests/tests-iniciales.test.ts, dentro del bloque describe('CV en formato PDF'):

const cvDocx = () => ({
    filePath: 'uploads/1712345678-cv-maria.docx',
    fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
});

it('Archivo CV formato no esperado', () => {
    const cv = cvDocx();

    expect(cv.fileType).not.toBe('application/pdf');
    expect(() => validateCandidateData({ ...validCandidate(), cv })).not.toThrow();
});

Por qué el DOCX no se rechaza

Es el hallazgo relevante del caso, y por eso lo dejé documentado en un comentario sobre el test:

- validator.ts:74-78 — validateCV solo exige que filePath y fileType existan y sean string. No compara contra 'application/pdf'.
- fileUploadService.ts:15 — el fileFilter de multer acepta explícitamente el mimetype DOCX además del PDF.

Así que ninguna de las dos capas hace cumplir el "CV en PDF" de la historia de usuario. El test refleja el comportamiento real y deja visible ese hueco.