from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)

    chats = relationship('ChatHistory', back_populates='owner')
    conversations = relationship('Conversation', back_populates='owner')

class Conversation(Base):
    __tablename__ = 'conversations'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    title = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship('User', back_populates='conversations')
    messages = relationship('ChatHistory', back_populates='conversation')

class ChatHistory(Base):
    __tablename__ = 'chat_history'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    conversation_id = Column(Integer, ForeignKey('conversations.id'), nullable=True)
    message = Column(String)
    sender = Column(String)  # 'user' or 'bot'
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship('User', back_populates='chats')
    conversation = relationship('Conversation', back_populates='messages')
