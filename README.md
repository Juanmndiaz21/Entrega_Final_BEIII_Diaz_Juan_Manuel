# Entrega Final - Dockerizando nuestro Proyecto (Backend III)

API REST basada en Adoptme desarrollada con Node.js, Express y MongoDB para el curso de Backend III en Coderhouse. Incluye documentacion OpenAPI 3.0 con Swagger para el modulo de usuarios, tests funcionales para el router de adopciones y configuracion lista para contenedores con Docker.

Alumno: Diaz Juan Manuel

---

## Imagen en Dockerhub

- Enlace publico: [https://hub.docker.com/r/juanmndiaz/adoptme](https://hub.docker.com/r/juanmndiaz/adoptme)
- Referencia de imagen: `juanmndiaz/adoptme:latest`

---

## Requisitos Previos

- Node.js (v20.19+, v22 LTS o superior)
- MongoDB local o MongoDB Atlas
- Docker (para construir y ejecutar la imagen en contenedor)

---

## Variables de Entorno

Crea un archivo `.env` en la raiz del proyecto tomando como referencia `.env.example` (sin subir credenciales reales al repositorio):

```env
PORT=8080
MONGO_URL=mongodb://127.0.0.1:27017/adoptme
```

| Variable | Descripcion | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto HTTP donde escucha el servidor Express | `8080` |
| `MONGO_URL` | URI de conexion a MongoDB (local o Atlas) | `mongodb://127.0.0.1:27017/adoptme` |

---

## Ejecucion Local

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Iniciar el servidor:
   ```bash
   npm start
   ```
   En modo desarrollo con recarga automatica:
   ```bash
   npm run dev
   ```

---

## Documentacion con Swagger (Modulo Users)

Con el servidor corriendo, accede a la interfaz interactiva de Swagger UI en:

```text
http://localhost:8080/api/docs
```

Endpoints documentados del modulo `Users` (`/api/users`):
- `GET /api/users`: lista todos los usuarios registrados.
- `GET /api/users/:uid`: obtiene un usuario por su ID.
- `PUT /api/users/:uid`: actualiza los datos de un usuario existente.
- `DELETE /api/users/:uid`: elimina un usuario por su ID.

---

## Tests Funcionales (`adoption.router.js`)

Los tests funcionales cubren todos los endpoints de `/api/adoptions` (`GET /`, `GET /:aid` y `POST /:uid/:pid`) con escenarios de exito y error (IDs inexistentes, IDs con formato invalido, mascota ya adoptada) utilizando Mocha, Chai y Supertest, y limpian los datos creados al finalizar.

Asegurate de tener MongoDB activo y ejecuta:

```bash
npm test
```

---

## Uso con Docker

### 1. Construir la imagen localmente

```bash
docker build -t juanmndiaz/adoptme:latest .
```

### 2. Ejecutar el contenedor localmente

Si usas MongoDB en tu maquina host (Windows o macOS), utiliza `host.docker.internal` en lugar de `127.0.0.1`:

```bash
docker run --name adoptme-api -p 8080:8080 \
  -e PORT=8080 \
  -e MONGO_URL=mongodb://host.docker.internal:27017/adoptme \
  juanmndiaz/adoptme:latest
```

Si usas MongoDB Atlas o una instancia remota, reemplaza el valor de `MONGO_URL` por tu URI de conexion.

### 3. Descargar y ejecutar la imagen desde Dockerhub

```bash
docker pull juanmndiaz/adoptme:latest
docker run --name adoptme-api -p 8080:8080 \
  -e PORT=8080 \
  -e MONGO_URL=mongodb://host.docker.internal:27017/adoptme \
  juanmndiaz/adoptme:latest
```

Una vez levantado el contenedor, verifica la documentacion Swagger en `http://localhost:8080/api/docs`.

---

## Endpoints de Mocking (Pre-entrega 1)

- `GET /api/mocks/mockingpets`: devuelve 50 mascotas simuladas con Faker sin persistir en MongoDB.
- `GET /api/mocks/mockingusers`: devuelve 50 usuarios simulados con contrasena `"coder123"` hasheada con bcrypt.
- `POST /api/mocks/generateData`: genera e inserta en MongoDB la cantidad indicada de `users` y `pets`.

---

## Evidencias de Funcionamiento

### 1. Documentacion Swagger del modulo `Users` (`/api/docs`)

![Swagger UI modulo Users](docs/capturas/01-swagger-users.png)

![Swagger UI detalle GET /api/users](docs/capturas/02-swagger-get-users.png)

### 2. Tests funcionales de `adoption.router.js` (`npm test`)

![Tests funcionales de adopciones](docs/capturas/03-tests-adoptions.png)

### 3. Construccion de la imagen Docker (`docker build`)

![Docker build de la imagen](docs/capturas/04-docker-build.png)

### 4. Ejecucion del contenedor (`docker run` y `docker ps`)

![Docker run contenedor adoptme-api](docs/capturas/05-docker-run.png)

![Docker ps contenedor activo](docs/capturas/06-docker-ps.png)

### 5. Publicacion en Dockerhub (`docker push` y repositorio publico)

![Docker push a Dockerhub](docs/capturas/07-docker-push.png)

![Imagen publicada en Dockerhub](docs/capturas/08-dockerhub-tags.png)
