import os
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from huggingface_hub import InferenceClient
import auth, models, database

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None

MODEL_ID = "meta-llama/Meta-Llama-3-8B-Instruct"
client = InferenceClient(model=MODEL_ID, token=os.getenv('HUGGINGFACE_API_KEY'))

@router.post('/chat')
def chat(request: ChatRequest, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(auth.get_db)):
    # Handle Conversation
    conversation_id = request.conversation_id
    if not conversation_id:
        # Create new conversation
        # Use first 30 chars of message as title
        title = request.message[:30] + "..." if len(request.message) > 30 else request.message
        new_conversation = models.Conversation(user_id=current_user.id, title=title)
        db.add(new_conversation)
        db.commit()
        db.refresh(new_conversation)
        conversation_id = new_conversation.id
    else:
        # Verify conversation belongs to user
        conversation = db.query(models.Conversation).filter(models.Conversation.id == conversation_id, models.Conversation.user_id == current_user.id).first()
        if not conversation:
             raise HTTPException(status_code=404, detail="Conversation not found")

    # Save user message
    user_msg = models.ChatHistory(user_id=current_user.id, conversation_id=conversation_id, message=request.message, sender='user')
    db.add(user_msg)
    db.commit()

    # Get AI response
    try:
        messages = [{"role": "user", "content": request.message}]
        response = client.chat_completion(messages=messages, max_tokens=150)
        
        if response.choices and len(response.choices) > 0:
            bot_reply = response.choices[0].message.content
        else:
            bot_reply = "I am having trouble thinking right now."

    except Exception as e:
        bot_reply = 'Error connecting to AI brain.'
        print(f'Error: {e}')

    # Save bot message
    bot_msg = models.ChatHistory(user_id=current_user.id, conversation_id=conversation_id, message=bot_reply, sender='bot')
    db.add(bot_msg)
    db.commit()

    return {'response': bot_reply, 'conversation_id': conversation_id}

@router.get('/conversations')
def get_conversations(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(auth.get_db)):
    conversations = db.query(models.Conversation).filter(models.Conversation.user_id == current_user.id).order_by(models.Conversation.created_at.desc()).all()
    return conversations

@router.get('/history')
def get_history(conversation_id: Optional[int] = None, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(auth.get_db)):
    query = db.query(models.ChatHistory).filter(models.ChatHistory.user_id == current_user.id)
    if conversation_id:
        query = query.filter(models.ChatHistory.conversation_id == conversation_id)
    history = query.all()
    return history
