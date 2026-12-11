from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
from database import get_db
from models import Expense, Category, User
from schemas import ExpenseCreate, ExpenseOut
from auth import get_current_user

router = APIRouter(prefix="/expenses", tags=["Expenses"])

def to_output(expense):
    return ExpenseOut(
        id=expense.id, amount=expense.amount, date=expense.date,
        category_id=expense.category_id, category_name=expense.category.name
    )

@router.get("", response_model=list[ExpenseOut])
def list_expenses(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    items = (db.query(Expense).options(joinedload(Expense.category))
             .filter(Expense.user_id == user.id)
             .order_by(desc(Expense.date), desc(Expense.id)).all())
    return [to_output(item) for item in items]

@router.post("", response_model=ExpenseOut, status_code=201)
def create_expense(data: ExpenseCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    category = db.query(Category).filter(
        Category.id == data.category_id, Category.user_id == user.id
    ).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found.")
    expense = Expense(amount=data.amount, date=data.date, category_id=category.id, user_id=user.id)
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return to_output(expense)

@router.delete("/{expense_id}", status_code=204)
def delete_expense(expense_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    expense = db.query(Expense).filter(
        Expense.id == expense_id, Expense.user_id == user.id
    ).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found.")
    db.delete(expense)
    db.commit()
    return None
