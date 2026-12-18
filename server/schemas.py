from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class StrictModel(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)

class Profile(StrictModel):
    level: Literal['beginner', 'intermediate', 'advanced'] = 'beginner'
    style: Literal['analogy', 'steps', 'concise'] = 'analogy'
    interest: str = Field(default='everyday life', max_length=100)

class Message(StrictModel):
    role: Literal['user', 'assistant']
    text: str = Field(min_length=1, max_length=1200)

class ExplanationRequest(StrictModel):
    question: str = Field(min_length=1, max_length=2000)
    profile: Profile = Field(default_factory=Profile)
    history: list[Message] = Field(default_factory=list, max_length=6)
    mode: Literal['text', 'voice'] = 'text'
