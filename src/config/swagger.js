import path from 'path';
import { fileURLToPath } from 'url';
import swaggerJsdoc from 'swagger-jsdoc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Normalizo las barras para que glob encuentre los yaml en Windows y Linux
const docsGlob = path.join(__dirname, '../docs/**/*.yaml').replace(/\\/g, '/');

const swaggerOptions = {
    definition: {
        openapi: '3.0.1',
        info: {
            title: 'Documentacion API Adoptme',
            version: '1.0.0',
            description: 'Documentacion OpenAPI del modulo de usuarios de Adoptme'
        },
        servers: [
            {
                url: '/'
            }
        ]
    },
    apis: [docsGlob]
};

const swaggerSpecs = swaggerJsdoc(swaggerOptions);

export default swaggerSpecs;
