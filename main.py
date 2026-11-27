"""LocalMart demo backend: FastAPI + SQLite + role-based bearer tokens.
For classroom/demo use. Use HTTPS, secret management, rate limiting and hardened deployment before public launch.
"""
from __future__ import annotations
import hashlib, hmac, os, secrets, sqlite3, time
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Header, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.getenv("LOCALMART_DB", str(BASE_DIR / "localmart.db")))
TOKEN_SECRET = os.getenv("LOCALMART_TOKEN_SECRET", "CHANGE_THIS_DEMO_SECRET_BEFORE_DEPLOYMENT")
TOKEN_TTL = 60 * 60 * 8
app = FastAPI(title="LocalMart API", version="1.0.0", description="Demo marketplace API with role-based access.")
app.add_middleware(CORSMiddleware, allow_origins=["null"], allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$", allow_credentials=False, allow_methods=["*"], allow_headers=["*"])


def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def password_hash(password: str, salt: Optional[str] = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 240_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, expected = stored.split("$", 1)
        actual = password_hash(password, salt).split("$", 1)[1]
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def init_db():
    with db() as conn:
        conn.executescript("""
        CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('seller','admin')), display_name TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, seller_id INTEGER NOT NULL REFERENCES users(id), name TEXT NOT NULL, category TEXT NOT NULL, price REAL NOT NULL CHECK(price > 0), image_url TEXT NOT NULL DEFAULT '', stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0), approved INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, customer_name TEXT NOT NULL, customer_phone TEXT NOT NULL, delivery_address TEXT NOT NULL, items_json TEXT NOT NULL, total REAL NOT NULL CHECK(total >= 0), status TEXT NOT NULL DEFAULT 'Placed', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
        CREATE TABLE IF NOT EXISTS complaints (id INTEGER PRIMARY KEY, customer_name TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Open', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
        """)
        # Seed the requested demo accounts only on first initialization. Override via env vars for local setup.
        accounts = [
            (os.getenv("LOCALMART_SELLER_USERNAME", "seller"), os.getenv("LOCALMART_SELLER_PASSWORD", "seller@123"), "seller", "Local Seller"),
            (os.getenv("LOCALMART_ADMIN_USERNAME", "admin"), os.getenv("LOCALMART_ADMIN_PASSWORD", "admin@111"), "admin", "LocalMart Admin"),
        ]
        for username, password, role, display_name in accounts:
            exists = conn.execute("SELECT id FROM users WHERE username=?", (username,)).fetchone()
            if not exists:
                conn.execute("INSERT INTO users(username,password_hash,role,display_name) VALUES(?,?,?,?)", (username, password_hash(password), role, display_name))


def make_token(user: sqlite3.Row) -> str:
    payload = f"{user['id']}:{user['role']}:{int(time.time()) + TOKEN_TTL}:{secrets.token_hex(8)}"
    sig = hmac.new(TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return payload.encode().hex() + "." + sig


def current_user(authorization: Optional[str] = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Please log in first.")
    try:
        encoded, signature = authorization[7:].split(".", 1)
        payload = bytes.fromhex(encoded).decode()
        expected = hmac.new(TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected): raise ValueError()
        uid, role, expiry, _nonce = payload.split(":", 3)
        if int(expiry) < int(time.time()): raise ValueError()
        with db() as conn: user = conn.execute("SELECT id,username,role,display_name FROM users WHERE id=?", (int(uid),)).fetchone()
        if not user or user["role"] != role: raise ValueError()
        return dict(user)
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Session expired or invalid. Please log in again.")


def require_role(*roles):
    def checker(user=Depends(current_user)):
        if user["role"] not in roles: raise HTTPException(status_code=403, detail="You do not have permission to do that.")
        return user
    return checker

class LoginInput(BaseModel):
    username: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=1, max_length=200)
    role: str = Field(pattern="^(seller|admin)$")
class ProductInput(BaseModel):
    name: str = Field(min_length=2, max_length=90)
    category: str = Field(min_length=1, max_length=50)
    price: float = Field(gt=0, le=10000000)
    image_url: str = Field(default="", max_length=1000)
    stock: int = Field(default=0, ge=0, le=1000000)
class OrderInput(BaseModel):
    customer_name: str = Field(min_length=1, max_length=100)
    customer_phone: str = Field(min_length=5, max_length=30)
    delivery_address: str = Field(min_length=5, max_length=500)
    items: list[dict] = Field(min_length=1, max_length=100)
    total: float = Field(ge=0, le=100000000)
class ComplaintInput(BaseModel):
    customer_name: str = Field(min_length=1, max_length=100)
    subject: str = Field(min_length=2, max_length=120)
    message: str = Field(min_length=5, max_length=2000)

@app.on_event("startup")
def startup(): init_db()

@app.get("/api/health")
def health(): return {"status": "ok", "service": "LocalMart API", "database": "SQLite"}

@app.post("/api/auth/login")
def login(body: LoginInput):
    with db() as conn:
        user = conn.execute("SELECT * FROM users WHERE username=? AND role=?", (body.username.strip().lower(), body.role)).fetchone()
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect username or password for this role.")
    return {"access_token": make_token(user), "token_type": "bearer", "expires_in": TOKEN_TTL, "user": {"id": user["id"], "username": user["username"], "role": user["role"], "display_name": user["display_name"]}}

@app.get("/api/auth/me")
def me(user=Depends(current_user)): return user

@app.get("/api/products")
def list_products(user=Depends(current_user)):
    with db() as conn:
        if user["role"] == "admin": rows = conn.execute("SELECT p.*,u.username AS seller_username FROM products p JOIN users u ON u.id=p.seller_id ORDER BY p.id DESC").fetchall()
        else: rows = conn.execute("SELECT p.*,u.username AS seller_username FROM products p JOIN users u ON u.id=p.seller_id WHERE p.approved=1 OR p.seller_id=? ORDER BY p.id DESC", (user["id"],)).fetchall()
    return [dict(row) for row in rows]

@app.post("/api/products", status_code=201)
def create_product(body: ProductInput, user=Depends(require_role("seller"))):
    with db() as conn:
        cur = conn.execute("INSERT INTO products(seller_id,name,category,price,image_url,stock) VALUES(?,?,?,?,?,?)", (user["id"], body.name.strip(), body.category, body.price, body.image_url, body.stock))
        row = conn.execute("SELECT * FROM products WHERE id=?", (cur.lastrowid,)).fetchone()
    return dict(row)

@app.put("/api/products/{product_id}")
def update_product(product_id: int, body: ProductInput, user=Depends(current_user)):
    with db() as conn:
        row = conn.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone()
        if not row: raise HTTPException(404, "Product not found.")
        if user["role"] != "admin" and row["seller_id"] != user["id"]: raise HTTPException(403, "You can only edit your own listings.")
        conn.execute("UPDATE products SET name=?,category=?,price=?,image_url=?,stock=? WHERE id=?", (body.name.strip(), body.category, body.price, body.image_url, body.stock, product_id))
        return dict(conn.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone())

@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, user=Depends(current_user)):
    with db() as conn:
        row = conn.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone()
        if not row: raise HTTPException(404, "Product not found.")
        if user["role"] != "admin" and row["seller_id"] != user["id"]: raise HTTPException(403, "You can only delete your own listings.")
        conn.execute("DELETE FROM products WHERE id=?", (product_id,))
    return {"deleted": True, "id": product_id}

@app.patch("/api/products/{product_id}/approval")
def approve_product(product_id: int, approved: bool, user=Depends(require_role("admin"))):
    with db() as conn:
        cur = conn.execute("UPDATE products SET approved=? WHERE id=?", (int(approved), product_id))
        if cur.rowcount == 0: raise HTTPException(404, "Product not found.")
    return {"id": product_id, "approved": approved}

@app.post("/api/orders", status_code=201)
def create_order(body: OrderInput, user=Depends(current_user)):
    import json
    with db() as conn:
        cur = conn.execute("INSERT INTO orders(customer_name,customer_phone,delivery_address,items_json,total) VALUES(?,?,?,?,?)", (body.customer_name, body.customer_phone, body.delivery_address, json.dumps(body.items), body.total))
        row = conn.execute("SELECT * FROM orders WHERE id=?", (cur.lastrowid,)).fetchone()
    result = dict(row); result["items"] = json.loads(result.pop("items_json")); return result

@app.get("/api/orders")
def list_orders(user=Depends(current_user)):
    import json
    with db() as conn: rows = conn.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()
    result=[]
    for row in rows:
        item=dict(row); item["items"] = json.loads(item.pop("items_json")); result.append(item)
    return result

@app.patch("/api/orders/{order_id}/status")
def update_order_status(order_id: int, order_status: str, user=Depends(require_role("admin","seller"))):
    allowed={"Placed","Confirmed","Packed","Out for delivery","Delivered","Cancelled","Refunded"}
    if order_status not in allowed: raise HTTPException(422, "Unsupported order status.")
    with db() as conn:
        cur=conn.execute("UPDATE orders SET status=? WHERE id=?", (order_status, order_id))
        if not cur.rowcount: raise HTTPException(404, "Order not found.")
    return {"id":order_id,"status":order_status}

@app.post("/api/complaints", status_code=201)
def create_complaint(body: ComplaintInput, user=Depends(current_user)):
    with db() as conn:
        cur=conn.execute("INSERT INTO complaints(customer_name,subject,message) VALUES(?,?,?)", (body.customer_name,body.subject,body.message))
        row=conn.execute("SELECT * FROM complaints WHERE id=?", (cur.lastrowid,)).fetchone()
    return dict(row)

@app.get("/api/complaints")
def list_complaints(user=Depends(require_role("admin"))):
    with db() as conn: return [dict(row) for row in conn.execute("SELECT * FROM complaints ORDER BY id DESC").fetchall()]

@app.patch("/api/complaints/{complaint_id}/status")
def update_complaint_status(complaint_id: int, complaint_status: str, user=Depends(require_role("admin"))):
    if complaint_status not in {"Open","In review","Resolved"}: raise HTTPException(422, "Unsupported complaint status.")
    with db() as conn:
        cur=conn.execute("UPDATE complaints SET status=? WHERE id=?", (complaint_status,complaint_id))
        if not cur.rowcount: raise HTTPException(404,"Complaint not found.")
    return {"id":complaint_id,"status":complaint_status}

# Serve the existing frontend from the same origin as the API.
@app.get("/", include_in_schema=False)
def frontend(): return FileResponse(BASE_DIR / "index.html")
@app.get("/script.js", include_in_schema=False)
def frontend_script(): return FileResponse(BASE_DIR / "script.js", media_type="application/javascript")

@app.get("/style.css", include_in_schema=False)
def frontend_style(): return FileResponse(BASE_DIR / "style.css", media_type="text/css")
