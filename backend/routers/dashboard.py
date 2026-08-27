import uuid
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from database import get_db
from models import AgentLog, Order

router = APIRouter(tags=["audit"])


class LogRequest(BaseModel):
    session_id: str
    action: str
    reason: Optional[str] = None
    amount: Optional[float] = None
    status: Optional[str] = "ok"


@router.post("/api/audit-logs")
def create_log(body: LogRequest, db: Session = Depends(get_db)):
    log = AgentLog(
        session_id=body.session_id,
        action=body.action,
        reason=body.reason,
        amount=body.amount,
        status=body.status,
    )
    db.add(log)
    db.commit()
    return {"logged": True}


@router.get("/api/audit-logs")
def get_logs(db: Session = Depends(get_db)):
    logs = db.query(AgentLog).order_by(AgentLog.timestamp.desc()).limit(200).all()
    return logs


@router.get("/api/dashboard/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    orders = db.query(Order).filter(Order.status == "paid").all()
    total_revenue = sum(o.total_amount for o in orders)
    total_orders = len(orders)

    logs = db.query(AgentLog).all()
    recommendations = sum(1 for l in logs if "recommend" in l.action.lower())
    accepted = sum(1 for l in logs if "add_to_cart" in l.action.lower() and l.status == "ok")
    conversion = round((accepted / recommendations * 100) if recommendations > 0 else 0, 1)

    upsell_revenue = sum(
        o.total_amount for o in orders
        if any("recommend" in l.action.lower() for l in logs if l.session_id)
    )

    return {
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "ai_assisted_revenue": total_revenue,
        "upsell_revenue": upsell_revenue,
        "recommendations_made": recommendations,
        "recommendations_accepted": accepted,
        "conversion_rate": conversion,
    }
