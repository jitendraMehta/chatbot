from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from agent import ask_bot

app = FastAPI()

# Allow React dev servers to access FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    query: str
    thread_id: str = "1"

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    # bot_reply = ask_bot(request.query, request.thread_id)
    # return {"reply": bot_reply}
    return StreamingResponse(
        ask_bot(request.query, request.thread_id),
        media_type="text/plain"
    )

#python -m uvicorn main:app --reload
