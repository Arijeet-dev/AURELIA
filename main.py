from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
import asyncio
import os

app = FastAPI(title="AURELIA")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# Models
class Product(BaseModel):
    id: int
    name: str
    price: float
    imageUrl: str
    category: str

class ChatMessage(BaseModel):
    message: str

class PaymentData(BaseModel):
    cart: List[dict]
    total: float
    cardNumber: str
    expiry: str
    cvv: str

class ContactSubmission(BaseModel):
    name: str
    email: str
    message: str

# Mock Data
PRODUCTS = [
    {
        "id": 1,
        "name": "Obsidian Evening Gown",
        "price": 2450.00,
        "imageUrl": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1000&auto=format&fit=crop",
        "category": "Apparel"
    },
    {
        "id": 2,
        "name": "Champagne Silk Scarf",
        "price": 450.00,
        "imageUrl": "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?q=80&w=1000&auto=format&fit=crop",
        "category": "Accessories"
    },
    {
        "id": 3,
        "name": "Aurelia Gold Timepiece",
        "price": 8900.00,
        "imageUrl": "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=1000&auto=format&fit=crop",
        "category": "Watches"
    },
    {
        "id": 4,
        "name": "Cashmere Overcoat",
        "price": 3200.00,
        "imageUrl": "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?q=80&w=1000&auto=format&fit=crop",
        "category": "Apparel"
    },
    {
        "id": 5,
        "name": "Ivory Silk Blouse",
        "price": 850.00,
        "imageUrl": "https://images.unsplash.com/photo-1551163943-3f6a855d1153?q=80&w=1000&auto=format&fit=crop",
        "category": "Apparel"
    },
    {
        "id": 6,
        "name": "Midnight Leather Clutch",
        "price": 1200.00,
        "imageUrl": "https://images.unsplash.com/photo-1566150905458-1bf1fd113949?q=80&w=1000&auto=format&fit=crop",
        "category": "Accessories"
    }
]

@app.get("/products", response_model=List[Product])
async def get_products():
    return PRODUCTS

@app.post("/process-payment")
async def process_payment(data: PaymentData):
    await asyncio.sleep(2)  # Simulated delay
    return {"status": "success", "message": "Payment Successful", "transactionId": "AUR-123456"}

@app.post("/chat")
async def chat(msg: ChatMessage):
    user_msg = msg.message.lower()
    
    # AI Concierge Logic
    if "material" in user_msg or "fabric" in user_msg:
        response = "At AURELIA, we pride ourselves on using only the finest Italian silk and hand-sourced cashmere, ensuring an unparalleled tactile experience for our discerning clientele."
    elif "price" in user_msg or "cost" in user_msg:
        response = "Our collections represent the pinnacle of craftsmanship. While the investment is significant, the value of an AURELIA piece transcends seasons."
    elif "shipping" in user_msg or "delivery" in user_msg:
        response = "We offer complimentary white-glove delivery worldwide. Each piece is meticulously packaged to ensure it arrives in pristine condition."
    elif "hello" in user_msg or "hi" in user_msg:
        response = "Welcome to AURELIA. I am your personal AI concierge. How may I assist you in curating your wardrobe today?"
    else:
        response = "I understand. Our artisans are dedicated to perfection in every detail. Could you perhaps tell me more about the specific aesthetic you are seeking?"
    
    return {"response": response}

@app.post("/contact-submit")
async def contact_submit(data: ContactSubmission):
    # Here you would typically send an email or save to DB
    return {"status": "success", "message": "Thank you for reaching out. An AURELIA representative will contact you shortly."}

# Serve Static Files
@app.get("/")
async def read_index():
    return FileResponse("index.html")

# Mount the rest of the files (css, js, assets)
app.mount("/", StaticFiles(directory="."), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
