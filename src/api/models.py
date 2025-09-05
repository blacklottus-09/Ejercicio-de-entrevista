from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import String, Boolean, Text, list, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship, ForeignKey
from datetime import datetime

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = "user"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(60), unique= True, nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    salt: Mapped[str] = mapped_column(nullable=False)
    password: Mapped[str] = mapped_column(nullable=False)
    
    is_active: Mapped[bool] = mapped_column(Boolean(), nullable=False, default=True)

    
    tasks: Mapped[list["Task"]] = relationship(back_populates = "user")

    def serialize(self):
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
        }

class Task(db.Model):
    __tablename__ = "task"
    id : Mapped[int] = mapped_column(primary_key=True)
    label: Mapped[str] = mapped_column(Text, nullable = False)
    completed: Mapped[bool] = mapped_column(Boolean(), default = False)

    user_id : Mapped[int] = mapped_column(ForeignKey("user.id"),nullable =False)
    user : Mapped["User"] = relationship(back_populates = "taska")
    def serialize(self):
        return{
            "id": self.id,
            "label": self.label,
            "completed": self.completed,
            "user_id": self.user_id,
        }
        
class RevokedToken(db.Model):
    __tablename__ = 'revoked_token'
    id: Mapped[int] = mapped_column(primary_key=True)
    jti: Mapped[str] = mapped_column(String(36), unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
