import { validateCandidateData } from '../application/validator';
import { addCandidate } from '../application/services/candidateService';
import { Candidate } from '../domain/models/Candidate';
import { Education } from '../domain/models/Education';
import { WorkExperience } from '../domain/models/WorkExperience';
import { Resume } from '../domain/models/Resume';

const validCandidate = () => ({
    firstName: 'María',
    lastName: 'López',
    email: 'maria.lopez@example.com',
    phone: '612345678',
    address: 'Calle Mayor 10, Madrid',
});

const validEducation = (overrides = {}) => ({
    institution: 'Universidad de Sevilla',
    title: 'Grado en Informática',
    startDate: '2014-09-01',
    endDate: '2018-06-30',
    ...overrides,
});

const validExperience = (overrides = {}) => ({
    company: 'Indra',
    position: 'Desarrolladora Backend',
    startDate: '2020-09-01',
    endDate: '2022-12-31',
    ...overrides,
});

const validCvPdf = () => ({
    filePath: 'uploads/1712345678-cv-maria.pdf',
    fileType: 'application/pdf',
});

const cvDocx = () => ({
    filePath: 'uploads/1712345678-cv-maria.docx',
    fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
});

const completeApplication = () => ({
    ...validCandidate(),
    educations: [
        validEducation(),
        validEducation({
            institution: 'UNED',
            title: 'Máster en Inteligencia Artificial',
            startDate: '2018-09-01',
            endDate: '2020-07-15',
        }),
    ],
    workExperiences: [
        validExperience(),
        validExperience({
            company: 'Accenture',
            position: 'Ingeniera de Software',
            startDate: '2023-01-15',
            endDate: '2024-06-30',
        }),
    ],
    cv: validCvPdf(),
});

describe('Historia de usuario: registro de candidato a una vacante', () => {
    describe('Datos personales: nombre, apellido, correo, teléfono y dirección', () => {
        // CA: El candidato puede registrar nombre, apellido, correo, teléfono y dirección de domicilio.
        it('acepta un candidato con nombre, apellido, correo, teléfono y dirección válidos', () => {
            expect(() => validateCandidateData(validCandidate())).not.toThrow();
        });

        // CA: Nombre y apellido son obligatorios y deben ser nombres reales (letras, tildes, ñ, espacios).
        it('acepta nombres y apellidos con tildes, eñe y espacios', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    firstName: 'José Ángel',
                    lastName: 'Muñoz Núñez',
                })
            ).not.toThrow();
        });

        it('rechaza un nombre vacío o de un solo carácter', () => {
            expect(() => validateCandidateData({ ...validCandidate(), firstName: '' })).toThrow('Invalid name');
            expect(() => validateCandidateData({ ...validCandidate(), firstName: 'A' })).toThrow('Invalid name');
        });

        it('rechaza un apellido vacío o de un solo carácter', () => {
            expect(() => validateCandidateData({ ...validCandidate(), lastName: '' })).toThrow('Invalid name');
            expect(() => validateCandidateData({ ...validCandidate(), lastName: 'B' })).toThrow('Invalid name');
        });

        it('rechaza un nombre o apellido con números o símbolos', () => {
            expect(() => validateCandidateData({ ...validCandidate(), firstName: 'María2' })).toThrow('Invalid name');
            expect(() => validateCandidateData({ ...validCandidate(), lastName: 'López-' })).toThrow('Invalid name');
        });

        it('rechaza un nombre de más de 100 caracteres', () => {
            expect(() =>
                validateCandidateData({ ...validCandidate(), firstName: 'A'.repeat(101) })
            ).toThrow('Invalid name');
        });

        // CA: El correo es obligatorio y debe tener formato válido.
        it('rechaza un correo vacío o sin formato de email', () => {
            expect(() => validateCandidateData({ ...validCandidate(), email: '' })).toThrow('Invalid email');
            expect(() => validateCandidateData({ ...validCandidate(), email: 'maria.lopez' })).toThrow('Invalid email');
            expect(() => validateCandidateData({ ...validCandidate(), email: 'maria@dominio' })).toThrow('Invalid email');
        });

        // CA: El teléfono es opcional; si se informa, debe ser un número español de 9 dígitos (6, 7 o 9).
        it('acepta teléfonos válidos que empiezan por 6, 7 o 9', () => {
            expect(() => validateCandidateData({ ...validCandidate(), phone: '612345678' })).not.toThrow();
            expect(() => validateCandidateData({ ...validCandidate(), phone: '712345678' })).not.toThrow();
            expect(() => validateCandidateData({ ...validCandidate(), phone: '912345678' })).not.toThrow();
        });

        it('acepta un candidato sin teléfono', () => {
            const { phone, ...withoutPhone } = validCandidate();
            expect(phone).toBeDefined();
            expect(() => validateCandidateData(withoutPhone)).not.toThrow();
        });

        it('rechaza un teléfono con prefijo internacional, letras o longitud incorrecta', () => {
            expect(() => validateCandidateData({ ...validCandidate(), phone: '+34612345678' })).toThrow('Invalid phone');
            expect(() => validateCandidateData({ ...validCandidate(), phone: '512345678' })).toThrow('Invalid phone');
            expect(() => validateCandidateData({ ...validCandidate(), phone: '61234567' })).toThrow('Invalid phone');
            expect(() => validateCandidateData({ ...validCandidate(), phone: '6123456789' })).toThrow('Invalid phone');
        });

        // CA: La dirección de domicilio es opcional y no puede superar 100 caracteres.
        it('acepta un candidato sin dirección de domicilio', () => {
            const { address, ...withoutAddress } = validCandidate();
            expect(address).toBeDefined();
            expect(() => validateCandidateData(withoutAddress)).not.toThrow();
        });

        it('acepta una dirección de exactamente 100 caracteres y rechaza 101', () => {
            expect(() =>
                validateCandidateData({ ...validCandidate(), address: 'A'.repeat(100) })
            ).not.toThrow();
            expect(() =>
                validateCandidateData({ ...validCandidate(), address: 'A'.repeat(101) })
            ).toThrow('Invalid address');
        });
    });

    describe('CV en formato PDF', () => {
        // CA: El candidato puede adjuntar su CV en PDF (filePath + fileType application/pdf).
        it('acepta un CV con ruta y tipo MIME PDF', () => {
            expect(() =>
                validateCandidateData({ ...validCandidate(), cv: validCvPdf() })
            ).not.toThrow();
        });

        it('acepta un candidato sin CV (el adjunto es opcional)', () => {
            expect(() => validateCandidateData(validCandidate())).not.toThrow();
            expect(() => validateCandidateData({ ...validCandidate(), cv: {} })).not.toThrow();
        });

        it('rechaza un CV incompleto (sin filePath o sin fileType)', () => {
            expect(() =>
                validateCandidateData({ ...validCandidate(), cv: { fileType: 'application/pdf' } })
            ).toThrow('Invalid CV data');
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    cv: { filePath: 'uploads/cv.pdf' },
                })
            ).toThrow('Invalid CV data');
        });

        // CA: el CV solo se admite en PDF, así que un DOCX (u otro mimetype) debe rechazarse.
        it('Archivo CV formato no esperado', () => {
            const cv = cvDocx();

            expect(cv.fileType).not.toBe('application/pdf');
            expect(() => validateCandidateData({ ...validCandidate(), cv })).toThrow(
                'Invalid CV file type, only PDF is allowed'
            );
        });

        it('rechaza cualquier otro mimetype distinto de application/pdf', () => {
            const otherTypes = ['application/msword', 'image/png', 'text/plain', 'application/octet-stream'];

            for (const fileType of otherTypes) {
                expect(() =>
                    validateCandidateData({
                        ...validCandidate(),
                        cv: { filePath: 'uploads/cv-maria.bin', fileType },
                    })
                ).toThrow('Invalid CV file type, only PDF is allowed');
            }
        });

        it('rechaza un CV si filePath o fileType no son cadenas', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    cv: { filePath: 123, fileType: 'application/pdf' },
                })
            ).toThrow('Invalid CV data');
        });
    });

    describe('Referencias de estudios (varias)', () => {
        // CA: El candidato puede añadir varias formaciones con institución, título, fecha de inicio y de fin.
        it('acepta varias formaciones educativas con institución, título, inicio y fin', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    educations: [
                        validEducation(),
                        validEducation({
                            institution: 'UNED',
                            title: 'Máster en IA',
                            startDate: '2018-09-01',
                            endDate: '2020-07-15',
                        }),
                    ],
                })
            ).not.toThrow();
        });

        it('acepta una formación en curso (sin fecha de finalización)', () => {
            const { endDate, ...inProgress } = validEducation();
            expect(endDate).toBeDefined();
            expect(() =>
                validateCandidateData({ ...validCandidate(), educations: [inProgress] })
            ).not.toThrow();
        });

        it('acepta un candidato sin formaciones educativas', () => {
            expect(() => validateCandidateData({ ...validCandidate(), educations: [] })).not.toThrow();
        });

        it('rechaza una formación sin institución o con institución demasiado larga', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    educations: [validEducation({ institution: '' })],
                })
            ).toThrow('Invalid institution');
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    educations: [validEducation({ institution: 'I'.repeat(101) })],
                })
            ).toThrow('Invalid institution');
        });

        it('rechaza una formación sin título o con título demasiado largo', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    educations: [validEducation({ title: '' })],
                })
            ).toThrow('Invalid title');
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    educations: [validEducation({ title: 'T'.repeat(101) })],
                })
            ).toThrow('Invalid title');
        });

        it('rechaza fechas de formación que no estén en formato YYYY-MM-DD', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    educations: [validEducation({ startDate: '01/09/2014' })],
                })
            ).toThrow('Invalid date');
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    educations: [validEducation({ endDate: 'junio-2018' })],
                })
            ).toThrow('Invalid end date');
        });
    });

    describe('Experiencias laborales (varias)', () => {
        // CA: El candidato puede añadir varias experiencias con empresa, puesto, fecha de inicio y de fin.
        it('acepta varias experiencias laborales con empresa, puesto, inicio y fin', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [
                        validExperience(),
                        validExperience({
                            company: 'Accenture',
                            position: 'Senior Developer',
                            startDate: '2023-01-15',
                            endDate: '2024-06-30',
                        }),
                    ],
                })
            ).not.toThrow();
        });

        it('acepta un trabajo actual (sin fecha de finalización)', () => {
            const { endDate, ...currentJob } = validExperience();
            expect(endDate).toBeDefined();
            expect(() =>
                validateCandidateData({ ...validCandidate(), workExperiences: [currentJob] })
            ).not.toThrow();
        });

        it('acepta un candidato sin experiencias laborales', () => {
            expect(() => validateCandidateData({ ...validCandidate(), workExperiences: [] })).not.toThrow();
        });

        it('rechaza una experiencia sin empresa o con empresa demasiado larga', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [validExperience({ company: '' })],
                })
            ).toThrow('Invalid company');
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [validExperience({ company: 'C'.repeat(101) })],
                })
            ).toThrow('Invalid company');
        });

        it('rechaza una experiencia sin puesto o con puesto demasiado largo', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [validExperience({ position: '' })],
                })
            ).toThrow('Invalid position');
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [validExperience({ position: 'P'.repeat(101) })],
                })
            ).toThrow('Invalid position');
        });

        it('rechaza una descripción laboral de más de 200 caracteres', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [validExperience({ description: 'D'.repeat(201) })],
                })
            ).toThrow('Invalid description');
        });

        it('rechaza fechas laborales que no estén en formato YYYY-MM-DD', () => {
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [validExperience({ startDate: '2020/09/01' })],
                })
            ).toThrow('Invalid date');
            expect(() =>
                validateCandidateData({
                    ...validCandidate(),
                    workExperiences: [validExperience({ endDate: '31-12-2022' })],
                })
            ).toThrow('Invalid end date');
        });
    });

    describe('Solicitud completa según la historia de usuario', () => {
        // CA: El candidato puede enviar juntos datos personales, CV PDF, varias formaciones y varias experiencias.
        it('acepta la solicitud completa (datos personales + CV PDF + varias formaciones + varias experiencias)', () => {
            expect(() => validateCandidateData(completeApplication())).not.toThrow();
        });
    });
});

describe('Servicio addCandidate: persistencia del registro', () => {
    beforeEach(() => {
        jest.spyOn(Candidate.prototype, 'save').mockResolvedValue({
            id: 1,
            firstName: 'María',
            lastName: 'López',
            email: 'maria.lopez@example.com',
            phone: '612345678',
            address: 'Calle Mayor 10, Madrid',
        } as any);

        jest.spyOn(Education.prototype, 'save').mockImplementation(async function (this: Education) {
            expect(this.candidateId).toBe(1);
            return this as any;
        });

        jest.spyOn(WorkExperience.prototype, 'save').mockImplementation(async function (this: WorkExperience) {
            expect(this.candidateId).toBe(1);
            return this as any;
        });

        jest.spyOn(Resume.prototype, 'save').mockImplementation(async function (this: Resume) {
            expect(this.candidateId).toBe(1);
            return this as any;
        });
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    // CA: Al enviar una solicitud válida se persisten candidato, formaciones, experiencias y CV.
    it('guarda el candidato y asocia varias formaciones, varias experiencias y el CV PDF', async () => {
        const saved = await addCandidate(completeApplication());

        expect(saved).toEqual(expect.objectContaining({ id: 1, email: 'maria.lopez@example.com' }));
        expect(Candidate.prototype.save).toHaveBeenCalledTimes(1);
        expect(Education.prototype.save).toHaveBeenCalledTimes(2);
        expect(WorkExperience.prototype.save).toHaveBeenCalledTimes(2);
        expect(Resume.prototype.save).toHaveBeenCalledTimes(1);
    });

    it('no intenta guardar formaciones, experiencias ni CV si no se envían', async () => {
        await addCandidate(validCandidate());

        expect(Candidate.prototype.save).toHaveBeenCalledTimes(1);
        expect(Education.prototype.save).not.toHaveBeenCalled();
        expect(WorkExperience.prototype.save).not.toHaveBeenCalled();
        expect(Resume.prototype.save).not.toHaveBeenCalled();
    });

    // El servicio envuelve el Error de validación: throw new Error(error) => "Error: <mensaje>"
    it('propaga el error de validación envuelto cuando los datos personales son inválidos', async () => {
        await expect(addCandidate({ ...validCandidate(), email: 'no-es-un-email' })).rejects.toThrow(
            'Error: Invalid email'
        );
        expect(Candidate.prototype.save).not.toHaveBeenCalled();
    });

    it('indica que el correo ya existe cuando Prisma devuelve P2002', async () => {
        (Candidate.prototype.save as jest.Mock).mockRejectedValueOnce({ code: 'P2002' });

        await expect(addCandidate(validCandidate())).rejects.toThrow(
            'The email already exists in the database'
        );
    });
});
