from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.services.auth_service import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/signup", response_model=schemas.TokenOut)
def signup(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    clean_user = user_in.username.strip()
    if len(clean_user) < 3 or len(user_in.password) < 4:
        raise HTTPException(status_code=400, detail="Username must be 3+ chars and password 4+ chars")

    existing = db.query(models.User).filter(models.User.username == clean_user).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already registered")

    new_user = models.User(
        username=clean_user,
        hashed_password=hash_password(user_in.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(new_user.username)
    return schemas.TokenOut(access_token=token, username=new_user.username)

@router.post("/login", response_model=schemas.TokenOut)
def login(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == user_in.username.strip()).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    token = create_access_token(user.username)
    return schemas.TokenOut(access_token=token, username=user.username)
