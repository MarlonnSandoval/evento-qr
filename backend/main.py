from fastapi import FastAPI
from pydantic import BaseModel
from database import SessionLocal, engine
import models
import qrcode
import base64
from io import BytesIO
from fastapi.middleware.cors import CORSMiddleware



# Crear tablas
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # puedes restringir luego
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Esquema de entrada
class InvitadoCreate(BaseModel):
    nombre: str
    telefono: str
    dni: str
    evento_id: int

@app.post("/register")
def register(invitado: InvitadoCreate):
    db = SessionLocal()

    nuevo = models.Invitado(
        nombre=invitado.nombre,
        telefono=invitado.telefono,
        dni=invitado.dni,
        evento_id=invitado.evento_id
    )

    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)

    # 🔥 Guarda valores antes de cerrar
    invitado_id = nuevo.id

    # Generar QR
    qr_data = f"INVITADO:{invitado_id}"

    qr = qrcode.make(qr_data)

    buffer = BytesIO()
    qr.save(buffer, format="PNG")
    qr_base64 = base64.b64encode(buffer.getvalue()).decode()

    nuevo.qr_codigo = qr_base64
    db.commit()

    db.close()

    # ✅ usar variable, no objeto
    return {
        "message": "Registrado correctamente",
        "id": invitado_id,
        "qr": qr_base64
    }

@app.get("/eventos")
def get_eventos():
    db = SessionLocal()

    eventos = db.query(models.Evento).all()

    db.close()

    return eventos

@app.post("/validar/{id}")
def validar(id: int):
    db = SessionLocal()

    try:
        # 1. Buscar invitado
        invitado = db.query(models.Invitado).filter(models.Invitado.id == id).first()

        if not invitado:
            return {"status": "error", "message": "Invitado no existe ❌"}

        # 2. Verificar si ya ingresó
        existe = db.query(models.Asistente).filter(
            models.Asistente.invitado_id == id
        ).first()

        if existe:
            return {"status": "warning", "message": "Ya ingresó ⚠️"}

        # 3. Registrar asistencia
        asistencia = models.Asistente(invitado_id=id)
        db.add(asistencia)
        db.commit()

        return {
            "status": "ok",
            "message": "Ingreso permitido ✅",
            "nombre": invitado.nombre,
            "evento_id": invitado.evento_id
        }

    finally:
        db.close()


from sqlalchemy.orm import joinedload

@app.get("/invitado/{dni}")
def buscar_invitado(dni: str):
    db = SessionLocal()
    try:
        # Usamos join para traer información del evento y evitar múltiples consultas
        invitados = db.query(models.Invitado).filter(models.Invitado.dni == dni).all()

        if not invitados:
            return {"status": "error", "data": [], "message": "No encontrado"}

        resultado = []
        for inv in invitados:
            # En lugar de query manual, podrías usar relaciones de SQLAlchemy
            # Aquí simulamos la lógica optimizada:
            evento = db.query(models.Evento).filter(models.Evento.id == inv.evento_id).first()
            
            # .exists() es más rápido que traer todo el registro de asistencia
            existe_asistencia = db.query(models.Asistente).filter(
                models.Asistente.invitado_id == inv.id
            ).first()

            resultado.append({
                "id": inv.id,
                "nombre": inv.nombre,
                "dni": inv.dni,
                "telefono": inv.telefono,
                "evento": evento.nombre_evento if evento else "Sin evento",
                "qr": inv.qr_codigo,
                "estado": "usado" if existe_asistencia else "disponible"
            })

        return {"status": "ok", "data": resultado}
    finally:
        db.close()