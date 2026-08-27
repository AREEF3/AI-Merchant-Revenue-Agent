from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from database import get_db
from agent.agent import run_agent

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    session_id: str
    customer_id: str
    cart_id: str
    message: str
    history: Optional[List[ChatMessage]] = []


@router.post("")
def chat(body: ChatRequest):
    history = [{"role": m.role, "content": m.content} for m in body.history]
    result = run_agent(
        session_id=body.session_id,
        customer_id=body.customer_id,
        cart_id=body.cart_id,
        message=body.message,
        history=history,
    )
    return result
