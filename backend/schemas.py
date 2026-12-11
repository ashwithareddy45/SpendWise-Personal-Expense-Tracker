from datetime import date
from pydantic import BaseModel, EmailStr, Field, ConfigDict

class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    name: str

class CategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)

class CategoryOut(BaseModel):
    id: int
    name: str
    model_config = ConfigDict(from_attributes=True)

class ExpenseCreate(BaseModel):
    amount: float = Field(gt=0)
    category_id: int
    date: date

class ExpenseOut(BaseModel):
    id: int
    amount: float
    date: date
    category_id: int
    category_name: str
