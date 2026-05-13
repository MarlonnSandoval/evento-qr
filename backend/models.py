from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, DateTime, ForeignKey
from database import Base
from sqlalchemy.sql import func

class Invitado(Base):
    __tablename__ = "invitados"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100))
    dni = Column(String(8))
    telefono = Column(String(9))
    evento_id = Column(Integer, ForeignKey("eventos.id"))
    qr_codigo = Column(Text)
    fecha_registro = Column(TIMESTAMP, server_default=func.now())

class Evento(Base):
    __tablename__ = "eventos"

    id = Column(Integer, primary_key=True, index=True)
    nombre_evento = Column(String(100))
    fecha_evento = Column(DateTime)

class Asistente(Base):
    __tablename__ = "asistentes"

    id = Column(Integer, primary_key=True, index=True)
    invitado_id = Column(Integer, ForeignKey("invitados.id"))
    fecha_ingreso = Column(TIMESTAMP, server_default=func.now())