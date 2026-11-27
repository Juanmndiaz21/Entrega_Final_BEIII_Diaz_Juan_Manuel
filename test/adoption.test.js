import { expect } from 'chai';
import mongoose from 'mongoose';
import supertest from 'supertest';

import app from '../src/app.js';
import { adoptionsService, petsService, usersService } from '../src/services/index.js';

const requester = supertest(app);

describe('Tests funcionales de /api/adoptions', function () {
    this.timeout(10000);

    const createdUserIds = [];
    const createdPetIds = [];
    const createdAdoptionIds = [];

    let testUser;
    let testPet;
    let createdAdoptionId;

    before(async () => {
        // Espero a que Mongoose termine la conexion inicial de app.js antes de operar
        if (mongoose.connection.readyState === 0) {
            const mongoUrl = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/adoptme';
            await mongoose.connect(mongoUrl);
        } else if (mongoose.connection.readyState !== 1) {
            await mongoose.connection.asPromise();
        }

        const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

        testUser = await usersService.create({
            first_name: 'Test',
            last_name: 'Adopter',
            email: `test.adopter.${uniqueSuffix}@example.com`,
            password: 'hashedTestPassword123',
            role: 'user',
            pets: []
        });
        createdUserIds.push(testUser._id);

        testPet = await petsService.create({
            name: 'Firulais',
            specie: 'dog',
            birthDate: new Date('2022-05-10'),
            adopted: false
        });
        createdPetIds.push(testPet._id);
    });

    after(async () => {
        // Limpio solo los documentos que cree durante esta suite para no afectar otros datos
        for (const aid of createdAdoptionIds) {
            await adoptionsService.delete(aid);
        }
        for (const pid of createdPetIds) {
            await petsService.delete(pid);
        }
        for (const uid of createdUserIds) {
            await usersService.delete(uid);
        }

        await mongoose.connection.close();
    });

    describe('POST /api/adoptions/:uid/:pid', () => {
        it('debe crear una adopcion valida y actualizar el usuario y la mascota', async () => {
            const res = await requester.post(`/api/adoptions/${testUser._id}/${testPet._id}`);

            expect(res.status).to.equal(200);
            expect(res.body).to.have.property('status', 'success');
            expect(res.body).to.have.property('message', 'Pet adopted');

            const updatedPet = await petsService.getBy({ _id: testPet._id });
            expect(updatedPet.adopted).to.equal(true);
            expect(updatedPet.owner.toString()).to.equal(testUser._id.toString());

            const updatedUser = await usersService.getUserById(testUser._id);
            const hasPet = updatedUser.pets.some(p => p._id.toString() === testPet._id.toString());
            expect(hasPet).to.equal(true);

            const adoptionRecord = await adoptionsService.getBy({
                owner: testUser._id,
                pet: testPet._id
            });
            expect(adoptionRecord).to.not.be.null;

            createdAdoptionId = adoptionRecord._id.toString();
            createdAdoptionIds.push(adoptionRecord._id);
        });

        it('debe devolver 400 si la mascota ya fue adoptada', async () => {
            const res = await requester.post(`/api/adoptions/${testUser._id}/${testPet._id}`);

            expect(res.status).to.equal(400);
            expect(res.body).to.have.property('status', 'error');
            expect(res.body).to.have.property('error', 'Pet is already adopted');
        });

        it('debe devolver 404 si el usuario no existe', async () => {
            const nonExistentUserId = new mongoose.Types.ObjectId();
            const res = await requester.post(`/api/adoptions/${nonExistentUserId}/${testPet._id}`);

            expect(res.status).to.equal(404);
            expect(res.body).to.have.property('status', 'error');
            expect(res.body).to.have.property('error', 'user Not found');
        });

        it('debe devolver 404 si la mascota no existe', async () => {
            const nonExistentPetId = new mongoose.Types.ObjectId();
            const res = await requester.post(`/api/adoptions/${testUser._id}/${nonExistentPetId}`);

            expect(res.status).to.equal(404);
            expect(res.body).to.have.property('status', 'error');
            expect(res.body).to.have.property('error', 'Pet not found');
        });

        it('debe devolver 400 si el id de usuario tiene formato invalido', async () => {
            const res = await requester.post(`/api/adoptions/id-invalido/${testPet._id}`);

            expect(res.status).to.equal(400);
            expect(res.body).to.have.property('status', 'error');
        });

        it('debe devolver 400 si el id de mascota tiene formato invalido', async () => {
            const res = await requester.post(`/api/adoptions/${testUser._id}/id-invalido`);

            expect(res.status).to.equal(400);
            expect(res.body).to.have.property('status', 'error');
        });
    });

    describe('GET /api/adoptions', () => {
        it('debe devolver todas las adopciones incluyendo la creada en los tests', async () => {
            const res = await requester.get('/api/adoptions');

            expect(res.status).to.equal(200);
            expect(res.body).to.have.property('status', 'success');
            expect(res.body.payload).to.be.an('array');

            const found = res.body.payload.find(a => a._id === createdAdoptionId);
            expect(found).to.not.be.undefined;
            expect(found.owner).to.equal(testUser._id.toString());
            expect(found.pet).to.equal(testPet._id.toString());
        });
    });

    describe('GET /api/adoptions/:aid', () => {
        it('debe devolver una adopcion especifica por su id', async () => {
            const res = await requester.get(`/api/adoptions/${createdAdoptionId}`);

            expect(res.status).to.equal(200);
            expect(res.body).to.have.property('status', 'success');
            expect(res.body.payload).to.be.an('object');
            expect(res.body.payload._id).to.equal(createdAdoptionId);
            expect(res.body.payload.owner).to.equal(testUser._id.toString());
            expect(res.body.payload.pet).to.equal(testPet._id.toString());
        });

        it('debe devolver 404 si la adopcion no existe', async () => {
            const nonExistentAdoptionId = new mongoose.Types.ObjectId();
            const res = await requester.get(`/api/adoptions/${nonExistentAdoptionId}`);

            expect(res.status).to.equal(404);
            expect(res.body).to.have.property('status', 'error');
            expect(res.body).to.have.property('error', 'Adoption not found');
        });

        it('debe devolver 400 si el id de adopcion tiene formato invalido', async () => {
            const res = await requester.get('/api/adoptions/id-invalido');

            expect(res.status).to.equal(400);
            expect(res.body).to.have.property('status', 'error');
        });
    });
});
